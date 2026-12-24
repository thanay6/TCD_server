
const {
    sequelize,
    Subscription,
    Transaction,
    Users
} = require("../../config/sequelize");

const { verifySubscriptionSignature, fetchRazorpayPayment,
    getSubscriptionPayments, getRazorpaySubscription
} = require("../razorpay/razorpayService");


const verifySubscriptionPayment = async ({
    user_id,
    subscription_id,
    razorpay_payment_id,
    razorpay_subscription_id,
    razorpay_signature
}) => {

    // 1. Verify Razorpay signature
    const signatureValid = verifySubscriptionSignature({
        razorpay_payment_id,
        razorpay_subscription_id,
        razorpay_signature
    });

    if (!signatureValid) {
        throw new Error("Invalid Razorpay payment signature");
    }

    // 2. Find local subscription
    const subscription = await Subscription.findOne({
        where: {
            id: subscription_id,
            user_id,
            razorpay_subscription_id
        }
    });

    if (!subscription) {
        throw new Error("Subscription not found");
    }

    // 3. Fetch payment directly from Razorpay
    const razorpayPayment = await fetchRazorpayPayment(
        razorpay_payment_id
    );

    // 4. Verify payment belongs to this subscription
    if (
        razorpayPayment.subscription_id !== razorpay_subscription_id
    ) {
        throw new Error("Payment does not belong to this subscription");
    }

    // 5. Accept only authorized or captured payments
    if (!["authorized", "captured"].includes(razorpayPayment.status)) {
        throw new Error("Payment is not successful");
    }

    const transactionStatus =
        razorpayPayment.status === "captured"
            ? "CAPTURED"
            : "AUTHORIZED";

    // 6. Save transaction
    const dbTransaction = await sequelize.transaction();

    try {

        // Prevent duplicate transaction records
        const existingTransaction = await Transaction.findOne({
            where: {
                razorpay_payment_id
            },
            transaction: dbTransaction,
            lock: dbTransaction.LOCK.UPDATE
        });

        if (existingTransaction) {

            // Ensure payment belongs to the same subscription
            if (
                String(existingTransaction.subscription_id) !==
                String(subscription.id)
            ) {
                throw new Error(
                    "Payment is already associated with another subscription"
                );
            }

            // Update existing transaction with verified details
            await existingTransaction.update({
                status: transactionStatus,
                signature_verified: true,
                payment_method: razorpayPayment.method || null,
                paid_at:
                    razorpayPayment.status === "captured"
                        ? new Date(razorpayPayment.created_at * 1000)
                        : existingTransaction.paid_at,
                raw_response: razorpayPayment
            }, {
                transaction: dbTransaction
            });

            await dbTransaction.commit();

            return existingTransaction;

        }

        // Create new transaction
        const newTransaction = await Transaction.create({

            user_id,

            subscription_id: subscription.id,

            razorpay_payment_id,

            razorpay_subscription_id,

            razorpay_invoice_id:
                razorpayPayment.invoice_id || null,

            payment_type: "INITIAL",

            amount: razorpayPayment.amount,

            currency: razorpayPayment.currency,

            payment_method: razorpayPayment.method || null,

            status: transactionStatus,

            signature_verified: true,

            paid_at:
                razorpayPayment.status === "captured"
                    ? new Date(razorpayPayment.created_at * 1000)
                    : null,

            raw_response: razorpayPayment

        }, {
            transaction: dbTransaction
        });

        await dbTransaction.commit();

        return newTransaction;

    } catch (error) {

        await dbTransaction.rollback();

        throw error;
    }
};


const sucessSubscriptionPayment = async ({ user_id, subscription_id }) => {
    try {
        // 1. Find local subscription
        const subscriptionDetails = await Subscription.findOne({
            where: {
                id: subscription_id,
                user_id
            }
        });

        if (!subscriptionDetails) {
            const error = new Error("Subscription not found");
            error.statusCode = 404;
            throw error;
        }

        if (!subscriptionDetails.razorpay_subscription_id) {
            const error = new Error("Razorpay subscription ID not found");
            error.statusCode = 400;
            throw error;
        }

        const razorpay_subscription_id = subscriptionDetails.razorpay_subscription_id;

        // 2. Fetch all subscription payments
        const payments = await getSubscriptionPayments(razorpay_subscription_id);

        const savedPayments = [];
        const skippedPayments = [];

        // 3. Process payments
        for (const item of payments || []) {

            const payment_id = item.payment_id;

            if (!payment_id) continue;

            // 4. Fetch individual Razorpay payment
            const razorpayPayment = await fetchRazorpayPayment(
                payment_id
            );

            // 5. Verify payment belongs to this subscription
            // if (
            //     String(razorpayPayment.subscription_id) !==
            //     String(razorpay_subscription_id)
            // ) {
            //     throw new Error(
            //         `Payment ${payment_id} does not belong to this subscription`
            //     );
            // }

            // 6. Process only captured payments
            if (razorpayPayment.status !== "captured") {
                skippedPayments.push({
                    payment_id,
                    status: razorpayPayment.status
                });

                continue;
            }

            // 7. Start database transaction
            const dbTransaction = await sequelize.transaction();

            try {

                const existingTransaction = await Transaction.findOne({
                    where: {
                        razorpay_payment_id: payment_id
                    },
                    transaction: dbTransaction,
                    lock: dbTransaction.LOCK.UPDATE
                });

                if (existingTransaction) {

                    if (
                        String(existingTransaction.subscription_id) !==
                        String(subscriptionDetails.id)
                    ) {
                        throw new Error(
                            "Payment is already associated with another subscription"
                        );
                    }

                    await existingTransaction.update({
                        status: "CAPTURED",
                        payment_method: razorpayPayment.method || null,
                        paid_at: new Date(
                            razorpayPayment.created_at * 1000
                        ),
                        raw_response: razorpayPayment
                    }, {
                        transaction: dbTransaction
                    });

                    await dbTransaction.commit();

                    savedPayments.push(existingTransaction);
                    continue;
                }

                // 8. Create new transaction
                const newTransaction = await Transaction.create({
                    user_id,
                    subscription_id: subscriptionDetails.id,
                    razorpay_payment_id: payment_id,
                    razorpay_subscription_id,
                    razorpay_invoice_id: razorpayPayment.invoice_id || item.invoice_id || null,
                    payment_type: "RECURRING",
                    amount: razorpayPayment.amount,
                    currency: razorpayPayment.currency,
                    payment_method: razorpayPayment.method || null,
                    status: "CAPTURED",
                    signature_verified: false,
                    paid_at: new Date(razorpayPayment.created_at * 1000),
                    raw_response: razorpayPayment
                }, {
                    transaction: dbTransaction
                });

                await dbTransaction.commit();

                savedPayments.push(newTransaction);

            } catch (error) {

                if (!dbTransaction.finished) {
                    await dbTransaction.rollback();
                }

                throw error;
            }
        }

        if (savedPayments.length !== 0) {

            // 9. Fetch latest Razorpay subscription details
            const razorpaySubscription = await getRazorpaySubscription(
                razorpay_subscription_id
            );

            // 10. Validate Razorpay subscription status
            const validStatuses = [
                "CREATED",
                "AUTHENTICATED",
                "ACTIVE",
                "PENDING",
                "HALTED",
                "PAUSED",
                "CANCELLED",
                "COMPLETED",
                "EXPIRED"
            ];

            console.log("getRazorpaySubscription", getRazorpaySubscription);

            const razorpayStatus = razorpaySubscription.status.toUpperCase();

            if (!validStatuses.includes(razorpayStatus)) {
                throw new Error(
                    `Invalid Razorpay subscription status: ${razorpayStatus}`
                );
            }

            // 11. Update local subscription
            await subscriptionDetails.update({

                status: razorpayStatus,
                total_count: razorpaySubscription.total_count ?? null,
                paid_count: razorpaySubscription.paid_count ?? 0,
                remaining_count: razorpaySubscription.remaining_count ?? null,
                start_at: razorpaySubscription.start_at
                    ? new Date(razorpaySubscription.start_at * 1000)
                    : null,
                current_period_start: razorpaySubscription.current_start
                    ? new Date(razorpaySubscription.current_start * 1000)
                    : null,
                current_period_end: razorpaySubscription.current_end
                    ? new Date(razorpaySubscription.current_end * 1000)
                    : null,
                ended_at: razorpaySubscription.ended_at
                    ? new Date(razorpaySubscription.ended_at * 1000)
                    : null,
                cancel_at_cycle_end: Boolean(razorpaySubscription.cancel_at_cycle_end),
                razorpay_response: razorpaySubscription

            });

            await Users.update(
                {
                    subscribed: true
                },
                {
                    where: {
                        id: user_id
                    }
                }
            );
        }
        // 12. Return response
        return {

            message: "Subscription payments synchronized successfully",

            subscription: subscriptionDetails,

            // razorpay_subscription: razorpaySubscription,

            total_payments: (payments || []).length,

            saved_count: savedPayments.length,

            skipped_count: skippedPayments.length,

            payments: savedPayments,

            skipped_payments: skippedPayments

        };

    } catch (error) {

        console.error("Subscription payment sync error:", error);

        throw error;
    }
};


const recordPaymentFailure = async ({
    user_id,
    subscription_id,
    reason,
    error_code,
    error_description
}) => {

    const subscription = await Subscription.findOne({
        where: {
            id: subscription_id,
            user_id
        }
    });

    if (!subscription) {
        throw new Error("Subscription not found");
    }

    await subscription.update({
        last_checkout_error: {
            reason: reason || null,
            error_code: error_code || null,
            error_description: error_description || null,
            reported_at: new Date()
        }
    });

    return {
        subscription_id: subscription.id,
        status: subscription.status
    };
};

const getSubscriptionPayment = async (subscription_id) => {
    try {
        console.log(subscription_id);
        // 1. Find subscription in database
        const subscriptionDetails = await Subscription.findOne({
            where: {
                id: subscription_id,
            }
        });

        if (!subscriptionDetails) {
            const error = new Error("Subscription not found");
            error.statusCode = 404;
            throw error;
        }

        // 2. Check Razorpay subscription ID
        if (!subscriptionDetails.razorpay_subscription_id) {
            const error = new Error("Razorpay subscription ID not found");
            error.statusCode = 400;
            throw error;
        }

        // 3. Fetch payments from Razorpay
        const payments = await getSubscriptionPayments(
            subscriptionDetails.razorpay_subscription_id
        );

        // 4. Return payment details
        return {
            subscription_id: subscriptionDetails.id,
            razorpay_subscription_id: subscriptionDetails.razorpay_subscription_id,
            payments
        };

    } catch (error) {
        console.error("Get subscription payments error:", error);
        throw error;
    }
};


module.exports = {
    verifySubscriptionPayment,
    recordPaymentFailure,
    getSubscriptionPayment,
    sucessSubscriptionPayment,
};

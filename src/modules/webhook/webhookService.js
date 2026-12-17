
const {
    sequelize,
    Subscription,
    Transaction,
    WebhookEvent
} = require("../../config/sequelize");

const { UniqueConstraintError } = require("sequelize");


const subscriptionStatusMap = {
    "subscription.authenticated": "AUTHENTICATED",
    "subscription.activated": "ACTIVE",
    "subscription.charged": "ACTIVE",
    "subscription.pending": "PENDING",
    "subscription.halted": "HALTED",
    "subscription.paused": "PAUSED",
    "subscription.resumed": "ACTIVE",
    "subscription.cancelled": "CANCELLED",
    "subscription.completed": "COMPLETED"
};


const getPaymentType = async (subscription, transaction) => {

    const existingCount = await Transaction.count({
        where: {
            subscription_id: subscription.id,
            status: "CAPTURED"
        },
        transaction
    });

    return existingCount === 0 ? "INITIAL" : "RECURRING";
};


const processRazorpayWebhook = async ({
    eventId,
    eventType,
    payload
}) => {

    // 1. Find or create webhook event
    let webhookEvent = await WebhookEvent.findOne({
        where: {
            razorpay_event_id: eventId
        }
    });

    if (webhookEvent?.status === "PROCESSED") {
        return {
            duplicate: true,
            message: "Webhook already processed"
        };
    }

    if (!webhookEvent) {

        try {

            webhookEvent = await WebhookEvent.create({
                razorpay_event_id: eventId,
                event_type: eventType,
                payload,
                status: "RECEIVED"
            });

        } catch (error) {

            // Another request may have inserted the same event
            if (!(error instanceof UniqueConstraintError)) {
                throw error;
            }

            webhookEvent = await WebhookEvent.findOne({
                where: {
                    razorpay_event_id: eventId
                }
            });

            if (webhookEvent?.status === "PROCESSED") {
                return {
                    duplicate: true,
                    message: "Webhook already processed"
                };
            }
        }
    }

    try {

        const result = await sequelize.transaction(async (dbTransaction) => {

            // 2. Lock webhook event
            webhookEvent = await WebhookEvent.findByPk(
                webhookEvent.id,
                {
                    transaction: dbTransaction,
                    lock: dbTransaction.LOCK.UPDATE
                }
            );

            if (webhookEvent.status === "PROCESSED") {
                return {
                    duplicate: true,
                    message: "Webhook already processed"
                };
            }

            // 3. Mark as processing
            await webhookEvent.update({
                status: "PROCESSING",
                retry_count: webhookEvent.retry_count + 1,
                failure_reason: null
            }, {
                transaction: dbTransaction
            });

            const subscriptionEntity =
                payload.payload?.subscription?.entity;

            const paymentEntity =
                payload.payload?.payment?.entity;

            const razorpaySubscriptionId =
                subscriptionEntity?.id ||
                paymentEntity?.subscription_id;

            // 4. Find local subscription
            let subscription = null;

            if (razorpaySubscriptionId) {

                subscription = await Subscription.findOne({
                    where: {
                        razorpay_subscription_id: razorpaySubscriptionId
                    },
                    transaction: dbTransaction,
                    lock: dbTransaction.LOCK.UPDATE
                });

            }

            // A subscription event must be correlated to a local subscription.
            if (
                eventType.startsWith("subscription.") &&
                !subscription
            ) {
                throw new Error(
                    "Local subscription not found for Razorpay subscription"
                );
            }

            // 5. Process subscription lifecycle
            const newStatus = subscriptionStatusMap[eventType];

            if (subscription && newStatus) {

                const terminalStatuses = [
                    "CANCELLED",
                    "COMPLETED",
                    "EXPIRED"
                ];

                const updates = {};

                // Do not regress a terminal subscription.
                if (!terminalStatuses.includes(subscription.status)) {
                    updates.status = newStatus;
                }

                if (subscriptionEntity) {

                    if (subscriptionEntity.paid_count !== undefined) {
                        updates.paid_count = subscriptionEntity.paid_count;
                    }

                    if (subscriptionEntity.remaining_count !== undefined) {
                        updates.remaining_count =
                            subscriptionEntity.remaining_count;
                    }

                    if (subscriptionEntity.start_at) {
                        updates.start_at =
                            new Date(subscriptionEntity.start_at * 1000);
                    }

                    if (subscriptionEntity.current_start) {
                        updates.current_period_start =
                            new Date(subscriptionEntity.current_start * 1000);
                    }

                    if (subscriptionEntity.current_end) {
                        updates.current_period_end =
                            new Date(subscriptionEntity.current_end * 1000);
                    }

                    if (subscriptionEntity.ended_at) {
                        updates.ended_at =
                            new Date(subscriptionEntity.ended_at * 1000);
                    }

                }

                await subscription.update(updates, {
                    transaction: dbTransaction
                });
            }

            // 6. Process payment transaction
            const paymentEvents = [
                "subscription.charged",
                "payment.authorized",
                "payment.captured",
                "payment.failed"
            ];

            if (
                paymentEntity &&
                paymentEvents.includes(eventType) &&
                subscription
            ) {

                const paymentId = paymentEntity.id;

                if (!paymentId) {
                    throw new Error("Razorpay payment ID missing");
                }

                const paymentStatusMap = {
                    authorized: "AUTHORIZED",
                    captured: "CAPTURED",
                    failed: "FAILED"
                };

                const transactionStatus =
                    paymentStatusMap[paymentEntity.status];

                if (!transactionStatus) {
                    throw new Error(
                        "Unsupported Razorpay payment status"
                    );
                }

                let transactionRecord = await Transaction.findOne({
                    where: {
                        razorpay_payment_id: paymentId
                    },
                    transaction: dbTransaction,
                    lock: dbTransaction.LOCK.UPDATE
                });

                const paymentType = transactionRecord?.payment_type ||
                    await getPaymentType(subscription, dbTransaction);

                const transactionData = {

                    user_id: subscription.user_id,

                    subscription_id: subscription.id,

                    razorpay_payment_id: paymentId,

                    razorpay_subscription_id: razorpaySubscriptionId,

                    razorpay_invoice_id:
                        paymentEntity.invoice_id || null,

                    payment_type: paymentType,

                    amount: paymentEntity.amount,

                    currency: paymentEntity.currency || "INR",

                    payment_method: paymentEntity.method || null,

                    status: transactionStatus,

                    failure_code: paymentEntity.error_code || null,

                    failure_reason:
                        paymentEntity.error_description || null,

                    signature_verified: true,

                    paid_at: transactionStatus === "CAPTURED"
                        ? new Date(paymentEntity.created_at * 1000)
                        : null,

                    raw_response: paymentEntity
                };

                if (transactionRecord) {

                    if (
                        String(transactionRecord.subscription_id) !==
                        String(subscription.id)
                    ) {
                        throw new Error(
                            "Payment is associated with another subscription"
                        );
                    }

                    // Do not overwrite a captured payment with an older event.
                    if (
                        transactionRecord.status !== "CAPTURED" ||
                        transactionStatus === "CAPTURED"
                    ) {
                        await transactionRecord.update(transactionData, {
                            transaction: dbTransaction
                        });
                    }

                } else {

                    transactionRecord = await Transaction.create(
                        transactionData,
                        {
                            transaction: dbTransaction
                        }
                    );

                }
            }

            // 7. Store references on webhook event
            await webhookEvent.update({

                subscription_id: subscription?.id || null,

                razorpay_subscription_id:
                    razorpaySubscriptionId || null,

                razorpay_payment_id:
                    paymentEntity?.id || null,

                status: "PROCESSED",

                processed_at: new Date(),

                failure_reason: null

            }, {
                transaction: dbTransaction
            });

            return {
                duplicate: false,
                message: "Webhook processed successfully"
            };

        });

        return result;

    } catch (error) {

        // Processing failed; retain the event for retry/reconciliation.
        await WebhookEvent.update({

            status: "FAILED",

            failure_reason: error.message

        }, {
            where: {
                razorpay_event_id: eventId
            }
        });

        throw error;
    }
};


module.exports = {
    processRazorpayWebhook
};

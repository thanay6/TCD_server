const { Op } = require("sequelize");

const {
    sequelize,
    // Client,
    Consultant,
    Plan,
    Subscription,
    Users
} = require("../../config/sequelize");

const { createRazorpaySubscription, getRazorpaySubscription } = require("../razorpay/razorpayService");

const subscribeToPlan = async ({ user_id, plan_id }) => {
    let subscription;
    let user;
    let plan;

    // STEP 1: Validate and create the local subscription.
    // Keep all DB operations in this transaction.
    const dbTransaction = await sequelize.transaction();

    try {
        // Lock the user row to prevent concurrent subscription creation.
        user = await Users.findByPk(user_id, {
            transaction: dbTransaction,
            lock: dbTransaction.LOCK.UPDATE
        });

        if (!user) {
            throw new Error("User not found");
        }

        plan = await Plan.findByPk(plan_id, {
            transaction: dbTransaction
        });

        if (!plan) {
            throw new Error("Plan not found");
        }

        if (user.role !== plan.plan_for) {
            throw new Error("This plan is not available for this user type");
        }

        if (!plan.is_active) {
            throw new Error("Plan is inactive");
        }

        if (
            plan.razorpay_sync_status !== "SUCCESS" ||
            !plan.razorpay_plan_id
        ) {
            throw new Error("Plan is not synchronized with Razorpay");
        }

        const totalBillingCycles = Number(plan.total_billing_cycles);

        if (
            !Number.isInteger(totalBillingCycles) ||
            totalBillingCycles <= 0
        ) {
            throw new Error("A valid total_billing_cycles value is required");
        }

        // Check existing subscriptions.
        const existingSubscription = await Subscription.findOne({
            where: {
                user_id,
                status: {
                    [Op.in]: [
                        "CREATING",
                        "CREATED",
                        "AUTHENTICATED",
                        "ACTIVE",
                        "PENDING",
                        "HALTED",
                        "PAUSED"
                    ]
                }
            },
            transaction: dbTransaction
        });

        if (existingSubscription) {
            throw new Error("User already has an existing subscription");
        }

        // Create local subscription first.
        subscription = await Subscription.create(
            {
                user_id,
                plan_id: plan.id,

                // Snapshot plan details.
                plan_name: plan.name,
                plan_description: plan.description,
                plan_for: plan.plan_for,
                amount: plan.amount,
                currency: plan.currency,
                billing_interval: plan.billing_interval,
                interval_count: plan.interval_count,
                total_billing_cycles: totalBillingCycles,

                razorpay_plan_id: plan.razorpay_plan_id,

                total_count: totalBillingCycles,
                paid_count: 0,
                remaining_count: totalBillingCycles,

                status: "CREATING"
            },
            { transaction: dbTransaction }
        );

        await dbTransaction.commit();

    } catch (error) {
        await dbTransaction.rollback();
        throw error;
    }

    // STEP 2: Call Razorpay OUTSIDE the DB transaction.
    let razorpaySubscription;

    try {
        razorpaySubscription = await createRazorpaySubscription({
            plan,
            user,
            subscription
        });

    } catch (error) {
        // A definitive Razorpay creation failure.
        await subscription.update({
            status: "FAILED",
            failure_reason: error.message
        });

        throw error;
    }

    // STEP 3: Save Razorpay response in our database.
    // If this DB update fails, keep the record for reconciliation.
    // Do not mark it FAILED because Razorpay may have created it.
    await subscription.update({
        razorpay_subscription_id: razorpaySubscription.id,
        short_url: razorpaySubscription.short_url,
        status: "CREATED",

        total_count: razorpaySubscription.total_count,
        paid_count: razorpaySubscription.paid_count ?? 0,
        remaining_count: razorpaySubscription.remaining_count ?? null,

        razorpay_response: razorpaySubscription
    });

    // STEP 4: Return the checkout information to frontend.
    return {
        success: true,
        message: "Subscription created successfully",
        data: {
            subscription_id: subscription.id,
            razorpay: {
                key_id: process.env.RAZORPAY_KEY_ID,
                subscription_id: razorpaySubscription.id,
                short_url: razorpaySubscription.short_url
            },
            plan: {
                id: plan.id,
                name: plan.name,
                amount: plan.amount,
                currency: plan.currency,
                billing_interval: plan.billing_interval,
                interval_count: plan.interval_count
            },
            user: {
                name: user.name
            },
            status: "CREATED"
        }
    };
};

const fetchSubscription = async (subscription_id, user_id) => {
    try {
        console.log(subscription_id);
        console.log(user_id);
        
        // 1. Fetch subscription from database
        const subscription = await Subscription.findOne({
            where: {
                id: subscription_id,
                user_id
            }
        });

        console.log(subscription);
        if (!subscription) {
            throw new Error("Subscription not found");
        }

        // 2. Check Razorpay subscription ID
        if (!subscription.razorpay_subscription_id) {
            throw new Error("Razorpay subscription ID not found");
        }

        // 3. Fetch subscription details from Razorpay
        const razorpaySubscription = await getRazorpaySubscription(subscription.razorpay_subscription_id);

        // 4. Return both database and Razorpay details
        return {
            subscription,
            razorpay_subscription: razorpaySubscription
        };

    } catch (error) {
        console.error("Fetch subscription error:", error);
        throw error;
    }
};

const getAllSubscriptions = async (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const result = await Subscription.findAndCountAll({
    limit,
    offset,
    order: [["created_at", "DESC"]],
  });

  return {
    subscriptions: result.rows,
    pagination: {
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    },
  };
};
module.exports = {
    subscribeToPlan,
    fetchSubscription,
    getAllSubscriptions
};
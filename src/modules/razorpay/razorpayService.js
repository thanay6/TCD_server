
const razorpay = require("./razorpayConfig");

// Map your application's billing intervals to Razorpay intervals
const PERIOD_MAP = {
    DAY: "daily",
    WEEK: "weekly",
    MONTH: "monthly",
    YEAR: "yearly"
};

// Create a plan in Razorpay
const createRazorpayPlan = async (planData) => {

    try {
        const {
            name,
            description,
            amount,
            currency,
            billing_interval,
            interval_count
        } = planData;

        console.log("name", name);
        console.log("description", description);
        console.log("amount", amount);
        console.log("currency", currency);
        console.log("interval_count", interval_count);
        console.log("billing_interval", billing_interval);


        const period = PERIOD_MAP[billing_interval];

        if (!period) {
            throw new Error("Invalid billing interval");
        }

        if (!Number.isSafeInteger(Number(amount)) || Number(amount) <= 0) {
            throw new Error("Invalid plan amount");
        }

        const razorpayPlanData = {
            period,
            interval: interval_count,

            item: {
                name,
                amount: Number(amount),
                currency: currency.toUpperCase(),
                description: description || name
            }
        };

        console.log("razorpayPlanData", razorpayPlanData);


        const razorpayPlan = await razorpay.plans.create(
            razorpayPlanData
        );

        console.log("razorpayPlan", razorpayPlan);


        return razorpayPlan;

    } catch (error) {

        console.log("ereror create in razorpay plan ", error);

        throw (error);
    }
};

const getAllPlansFromRazorpay = async (count = 10, skip = 0) => {
    try {
        const razorpayPlans = await razorpay.plans.all(
            {
                count: Number(count),
                skip: Number(skip)
            }
        );

        return razorpayPlans;

    } catch (error) {
        console.error("Error fetching Razorpay plans:", error);
        throw error;
    }
};

const getRazorpayPlanById = async (razorpayPlanId) => {
    try {

        return await razorpay.plans.fetch(razorpayPlanId);

    } catch (error) {
        console.error("Error fetching Razorpay plans:", error);
        throw error;
    }
};


const createRazorpaySubscription = async ({
    plan,
    user,
    subscription,
}) => {

    const razorpaySubscription = await razorpay.subscriptions.create({
        plan_id: plan.razorpay_plan_id,

        total_count: plan.total_billing_cycles,

        quantity: 1,

        customer_notify: true,

        notes: {
            user_id: String(user.id),
            application_plan_id: String(plan.id),
            application_subscription_id: String(subscription.id),
        },
    });

    return razorpaySubscription;
};


module.exports = {
    createRazorpayPlan,
    getAllPlansFromRazorpay,
    createRazorpaySubscription,
    getRazorpayPlanById,
};

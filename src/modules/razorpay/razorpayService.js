
const razorpay = require("./razorpayConfig");
const crypto = require("crypto");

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

const verifySubscriptionSignature = ({
    razorpay_payment_id,
    razorpay_subscription_id,
    razorpay_signature
}) => {

    const body = `${razorpay_payment_id}|${razorpay_subscription_id}`;

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

    return crypto.timingSafeEqual(
        Buffer.from(expectedSignature, "hex"),
        Buffer.from(razorpay_signature, "hex")
    );
};

const fetchRazorpayPayment = async (paymentId) => {
    try {

        const payment = await razorpay.payments.fetch(paymentId);

        return payment;

    } catch (error) {

        console.error("Razorpay payment fetch error:", error);

        throw new Error("Unable to fetch payment details from Razorpay");
    }
};

const verifyWebhookSignature = ({ rawBody, signature }) => {

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret || !Buffer.isBuffer(rawBody) || !signature) {
        return false;
    }

    if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    return crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
    );
};

const getRazorpaySubscription = async (razorpay_subscription_id) => {
    try {
        const subscription = await razorpay.subscriptions.fetch(
            razorpay_subscription_id
        );

        return subscription;

    } catch (error) {
        console.error("Razorpay subscription fetch error:", error);

        throw new Error("Failed to fetch Razorpay subscription details");
    }
};

const getSubscriptionPayments = async (subscriptionId) => {
    try {
        const invoices = await razorpay.invoices.all({
            subscription_id: subscriptionId
        });

        const payments = invoices.items
            .filter(invoice => invoice.payment_id)
            .map(invoice => ({
                invoice_id: invoice.id,
                payment_id: invoice.payment_id,
                amount: invoice.amount,
                status: invoice.status,
                date: invoice.issued_at
            }));

        return payments;

    } catch (error) {
        console.error(error);
        throw error;
    }
};


module.exports = {
    createRazorpayPlan,
    getAllPlansFromRazorpay,
    createRazorpaySubscription,
    getRazorpayPlanById,
    verifySubscriptionSignature,
    fetchRazorpayPayment,
    verifyWebhookSignature,
    getRazorpaySubscription,
    getRazorpaySubscription,
    getSubscriptionPayments,
};


const subscriptionService = require("./subscription.service");

const subscribeToPlan = async (req, res) => {

    try {

        const { user_id, plan_id } = req.body;

        const subscription = await subscriptionService.subscribeToPlan({
            user_id,
            plan_id
        });

        return res.status(201).json({
            success: true,
            message: "Subscription created successfully. Complete the payment authorization.",
            data: {
                subscription
            }
        });

    } catch (error) {

        console.error("Subscribe error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const fetchSubscription = async (req, res) => {
    try {
        const { subscription_id } = req.params;
        const { user_id } = req.query;

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        const data = await subscriptionService.fetchSubscription(
            subscription_id,
            user_id
        );

        return res.status(200).json({
            success: true,
            message: "Subscription fetched successfully",
            data
        });

    } catch (error) {
        console.error("Fetch subscription error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch subscription"
        });
    }
};

const getAllSubscriptions = async (req, res, next) => {
  try {
    const result = await subscriptionService.getAllSubscriptions(req.query);

    return res.status(200).json({
      success: true,
      message: "Subscriptions fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
    subscribeToPlan,
    fetchSubscription,
    getAllSubscriptions
};

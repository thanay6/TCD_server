
const transactionService = require("./transactionService");

const verifyPayment = async (req, res) => {

    try {

        const result = await transactionService.verifySubscriptionPayment(req.body);

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            data: result
        });

    } catch (error) {

        console.error("Verify payment error:", error);

        const statusCode =
            error.message === "Invalid Razorpay payment signature" ||
                error.message === "Payment is not successful"
                ? 400
                : error.message.includes("not found") ||
                    error.message.includes("does not belong") ||
                    error.message.includes("already associated")
                    ? 404
                    : 500;

        return res.status(statusCode).json({
            success: false,
            message:
                statusCode === 500
                    ? "Unable to verify payment"
                    : error.message
        });
    }
};

const paymentFailure = async (req, res) => {

    try {

        const result = await transactionService.recordPaymentFailure(req.body);

        return res.status(200).json({
            success: true,
            message: "Checkout failure information recorded",
            data: result
        });

    } catch (error) {

        console.error("Payment failure error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

const sucessPayment = async (req, res) => {

    try {

        const { user_id, subscription_id } = req.body;

        const result = await transactionService.sucessSubscriptionPayment({ user_id, subscription_id });

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            data: result
        });

    } catch (error) {

        console.error("Verify payment error:", error);

        const statusCode =
            error.message === "Invalid Razorpay payment signature" ||
                error.message === "Payment is not successful"
                ? 400
                : error.message.includes("not found") ||
                    error.message.includes("does not belong") ||
                    error.message.includes("already associated")
                    ? 404
                    : 500;

        return res.status(statusCode).json({
            success: false,
            message:
                statusCode === 500
                    ? "Unable to verify payment"
                    : error.message
        });
    }
};


const getSubscriptionPayments = async (req, res) => {
    try {
        const { subcription_id } = req.params;

        console.log(subcription_id);

        const data = await transactionService.getSubscriptionPayment(
            subcription_id,
        );

        return res.status(200).json({
            success: true,
            message: "Subscription payments fetched successfully",
            data
        });

    } catch (error) {
        console.error("Get subscription payments controller error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch subscription payments"
        });
    }
};




module.exports = {
    verifyPayment,
    paymentFailure,
    getSubscriptionPayments,
    sucessPayment,
};

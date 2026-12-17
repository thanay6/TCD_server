
const { verifyWebhookSignature } = require("../razorpay/razorpayService");

const { webhookSchema } = require("./webhookValidation");

const webhookService = require("./webhookService");


const razorpayWebhook = async (req, res) => {

    try {

        const signature = req.headers["x-razorpay-signature"];
        const eventId = req.headers["x-razorpay-event-id"];

        // 1. Check raw body
        if (!Buffer.isBuffer(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook request body"
            });
        }

        // 2. Check required headers
        if (!signature || !eventId) {
            return res.status(400).json({
                success: false,
                message: "Missing Razorpay webhook headers"
            });
        }

        // 3. Verify webhook signature
        const signatureValid = verifyWebhookSignature({
            rawBody: req.body,
            signature
        });

        if (!signatureValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook signature"
            });
        }

        // 4. Parse JSON only after signature verification
        let payload;

        try {
            payload = JSON.parse(req.body.toString("utf8"));
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid JSON payload"
            });
        }

        // 5. Validate webhook payload
        const { error, value } = webhookSchema.validate(payload, {
            abortEarly: false
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook payload",
                errors: error.details.map(item => item.message)
            });
        }

        // 6. Process webhook
        const result = await webhookService.processRazorpayWebhook({
            eventId,
            eventType: value.event,
            payload: value
        });

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {

        console.error("Razorpay webhook error:", error);

        // Non-2xx response allows Razorpay to retry.
        return res.status(500).json({
            success: false,
            message: "Webhook processing failed"
        });
    }
};


module.exports = {
    razorpayWebhook
};

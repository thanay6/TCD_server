
const express = require("express");

const router = express.Router();

const webhookController = require("./webhookController");

// Razorpay sends JSON, but we need its original raw bytes
router.post("/", express.raw({ type: "application/json", limit: "1mb" }), webhookController.razorpayWebhook);

module.exports = router;

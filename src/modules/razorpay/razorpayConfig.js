const Razorpay = require("razorpay");
require('dotenv').config();

const key_id = process.env.RAZORPAY_KEY_ID?.trim();
const key_secret = process.env.RAZORPAY_KEY_SECRET?.trim();


if (!key_id || !key_secret) {
    throw new Error("Razorpay credentials are missing. Check your .env file.");
}

const razorpay = new Razorpay({
    key_id,
    key_secret
});

module.exports = razorpay;
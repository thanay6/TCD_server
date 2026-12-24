
const Joi = require("joi");

const verifyPaymentSchema = Joi.object({
    user_id: Joi.number()
        .integer()
        .positive()
        .required(),

    subscription_id: Joi.number()
        .integer()
        .positive()
        .required(),

    razorpay_payment_id: Joi.string()
        .pattern(/^pay_[a-zA-Z0-9]+$/)
        .required(),

    razorpay_subscription_id: Joi.string()
        .pattern(/^sub_[a-zA-Z0-9]+$/)
        .required(),

    // razorpay_signature: Joi.string()
    //     .hex()
    //     .length(64)
    //     .required()
});

const paymentFailureSchema = Joi.object({
    subscription_id: Joi.number()
        .integer()
        .positive()
        .required(),

    reason: Joi.string()
        .trim()
        .max(500)
        .allow("", null),

    error_code: Joi.string()
        .max(100)
        .allow("", null),

    error_description: Joi.string()
        .trim()
        .max(1000)
        .allow("", null)
});

module.exports = {
    verifyPaymentSchema,
    paymentFailureSchema
};

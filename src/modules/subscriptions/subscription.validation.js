
const Joi = require("joi");

const subscribeSchema = Joi.object({

    user_id: Joi.number()
        .integer()
        .required()
        .messages({
            "number.base": "Invalid user ID",
            "number.integer": "User ID must be an integer",
            "any.required": "User ID is required"
        }),

    plan_id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base": "Plan ID must be a number",
            "any.required": "Plan ID is required"
        })

}).unknown(false);

module.exports = {
    subscribeSchema
};

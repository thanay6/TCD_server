
const Joi = require("joi");

// Create Plan Schema
const createPlanSchema = Joi.object({

    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required()
        .messages({
            "string.empty": "Plan name is required",
            "string.min": "Plan name must contain at least 2 characters",
            "string.max": "Plan name cannot exceed 100 characters",
            "any.required": "Plan name is required"
        }),

    description: Joi.string()
        .allow("", null)
        .optional(),

    plan_for: Joi.string()
        .valid("CLIENT", "CONSULTANT")
        .required()
        .messages({
            "any.only": "Plan type must be CLIENT or CONSULTANT",
            "any.required": "Plan type is required"
        }),

    amount: Joi.number()
        .integer()
        .positive()
        .max(Number.MAX_SAFE_INTEGER)
        .required()
        .messages({
            "number.base": "Amount must be a number",
            "number.integer": "Amount must be an integer in paise",
            "number.positive": "Amount must be greater than zero",
            "any.required": "Plan amount is required"
        }),

    currency: Joi.string()
        .uppercase()
        .length(3)
        .default("INR"),

    billing_interval: Joi.string()
        .valid("DAY", "WEEK", "MONTH", "YEAR")
        .required()
        .messages({
            "any.only": "Billing interval must be DAY, WEEK, MONTH or YEAR",
            "any.required": "Billing interval is required"
        }),

    interval_count: Joi.number()
        .integer()
        .min(1)
        .default(1),

    total_billing_cycles: Joi.number()
        .integer()
        .min(1)
        .allow(null)
        .default(null),

}).unknown(false);


// Update Plan Schema
const updatePlanSchema = Joi.object({

    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .messages({
            "string.empty": "Plan name cannot be empty",
            "string.min": "Plan name must contain at least 2 characters",
            "string.max": "Plan name cannot exceed 100 characters"
        }),

    description: Joi.string()
        .allow("", null),

    plan_for: Joi.string()
        .valid("CLIENT", "CONSULTANT")
        .messages({
            "any.only": "Plan type must be CLIENT or CONSULTANT"
        }),

    amount: Joi.number()
        .integer()
        .positive()
        .max(Number.MAX_SAFE_INTEGER)
        .messages({
            "number.base": "Amount must be a number",
            "number.integer": "Amount must be an integer in paise",
            "number.positive": "Amount must be greater than zero"
        }),

    currency: Joi.string()
        .uppercase()
        .length(3),

    is_active: Joi.boolean(),

    billing_interval: Joi.string()
        .valid("DAY", "WEEK", "MONTH", "YEAR")
        .messages({
            "any.only": "Billing interval must be DAY, WEEK, MONTH or YEAR"
        }),

    interval_count: Joi.number()
        .integer()
        .min(1),

    total_billing_cycles: Joi.number()
        .integer()
        .min(1)
        .allow(null)

}).min(1).unknown(false);


// Get All Plans Schema
const getAllPlansSchema = Joi.object({

    page: Joi.number()
        .integer()
        .min(1)
        .default(1),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10),

    plan_for: Joi.string()
        .valid("CLIENT", "CONSULTANT"),

    is_active: Joi.boolean(),

    billing_interval: Joi.string()
        .valid("DAY", "WEEK", "MONTH", "YEAR"),

    razorpay_sync_status: Joi.string()
        .valid("PENDING", "SUCCESS", "FAILED"),

    search: Joi.string()
        .trim()
        .max(100)

}).unknown(false);


// Get Plan By ID Schema
const getPlanByIdSchema = Joi.object({

    id: Joi.number()
        .integer()
        .positive()
        .required()

}).unknown(false);


// Get Plan By Razorpay ID Schema
const getPlanByRazorpayIdSchema = Joi.object({

    razorpayPlanId: Joi.string()
        .trim()
        .max(100)
        .required()

}).unknown(false);


module.exports = {
    createPlanSchema,
    updatePlanSchema,
    getAllPlansSchema,
    getPlanByIdSchema,
    getPlanByRazorpayIdSchema
};

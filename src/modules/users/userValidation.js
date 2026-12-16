
const Joi = require("joi");

// CREATE USER
const createUserSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required(),

    email: Joi.string()
        .trim()
        .email()
        .max(150)
        .lowercase()
        .required(),

    password: Joi.string()
        .min(8)
        .max(128)
        .required(),

    role: Joi.string()
        .valid("CLIENT", "CONSULTANT")
        .required(),
});

// UPDATE USER
const updateUserSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(3)
        .max(100),

    email: Joi.string()
        .trim()
        .email()
        .max(150)
        .lowercase(),
}).min(1);

// UPDATE USER STATUS
const updateStatusSchema = Joi.object({
    status: Joi.string()
        .valid("ACTIVE", "BLOCKED")
        .required(),
});

// GET USER BY ID / UPDATE / DELETE ID
const idSchema = Joi.object({
    id: Joi.number()
        .integer()
        .positive()
        .required(),
});

// GET ALL USERS
const getAllUsersSchema = Joi.object({
    page: Joi.number()
        .integer()
        .min(1)
        .default(1),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10),

    search: Joi.string()
        .trim()
        .allow(""),

    role: Joi.string()
        .valid("CLIENT", "CONSULTANT"),

    status: Joi.string()
        .valid("ACTIVE", "BLOCKED"),
});

// COMMON VALIDATION MIDDLEWARE
const validate = (schema, property = "body") => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[property], {
            abortEarly: false,
            stripUnknown: true,
            convert: true,
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: error.details.map(
                    (detail) => detail.message
                ),
            });
        }

        if (property === "query") {
            req.validatedQuery = value;
        } else {
            req[property] = value;
        }

        next();
    };
};

module.exports = {
    createUserSchema,
    updateUserSchema,
    updateStatusSchema,
    idSchema,
    getAllUsersSchema,
    validate,
};

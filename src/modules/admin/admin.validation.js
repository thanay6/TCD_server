
const Joi = require('joi');

const createAdminSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Name is required',
      'string.min': 'Name must contain at least 3 characters',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required',
    }),

  email: Joi.string()
    .trim()
    .email()
    .max(150)
    .required()
    .messages({
      'string.empty': 'Email is required',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),

  password: Joi.string()
    .min(8)
    .max(64)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
    .required()
    .messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must contain at least 8 characters',
      'string.max': 'Password cannot exceed 64 characters',
      'string.pattern.base':
        'Password must contain uppercase, lowercase, number and special character',
      'any.required': 'Password is required',
    }),
}).unknown(false);

const updateAdminSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(100),

  email: Joi.string()
    .trim()
    .email()
    .max(150),

  password: Joi.string()
    .min(8)
    .max(64)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
    .messages({
      'string.pattern.base':
        'Password must contain uppercase, lowercase, number and special character',
    }),
})
  .min(1)
  .unknown(false);

const adminIdSchema = Joi.object({
  id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Admin ID must be a number',
      'number.integer': 'Admin ID must be an integer',
      'number.positive': 'Admin ID must be greater than zero',
      'any.required': 'Admin ID is required',
    }),
});

module.exports = {
  createAdminSchema,
  updateAdminSchema,
  adminIdSchema,
};

const Joi = require('joi');
const Role = require('./auth.service')

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .max(150)
    .required(),
  password: Joi.string()
    .required(),

  loginAs: Joi.string()
    .valid("admin", "client", "consultant")
    .default("admin"),
}).unknown(false);

module.exports = {
  loginSchema,
};

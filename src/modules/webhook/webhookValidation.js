
const Joi = require("joi");

const webhookSchema = Joi.object({
    entity: Joi.string().required(),

    account_id: Joi.string().allow(null),

    event: Joi.string().required(),

    contains: Joi.array().items(Joi.string()).default([]),

    payload: Joi.object().required(),

    created_at: Joi.number().integer().required()

}).unknown(true);

module.exports = {
    webhookSchema
};

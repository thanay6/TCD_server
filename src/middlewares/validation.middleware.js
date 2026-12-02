
const AppError = require('../utils/app-error');

const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: false,
      convert: true,
    });

    if (error) {
      return next(new AppError('Validation failed', 422, {
        errors: error.details.map((detail) => detail.message),
      }));
    }

    req[property] = value;

    next();
  };
};

module.exports = validate;

const { errorResponse } = require('../utils/response');

const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json(
    errorResponse(
      err.message || 'Internal server error',
      err.data || null
    )
  );
};

module.exports = errorMiddleware;
const jwt = require('jsonwebtoken');
const AppError = require('../utils/app-error');

const validLoginTypes = ['admin', 'client', 'consultant'];

const authenticate = (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    return next(new AppError('A bearer token is required', 401));
  }

  if (!process.env.JWT_SECRET) {
    return next(new AppError('JWT authentication is not configured', 500));
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    console.log(payload);


    if (
      !payload ||
      !Number.isInteger(payload.id) ||
      payload.id <= 0
      || !validLoginTypes.includes(payload.loginAs)
      
    ) {
      return next(new AppError('Invalid or expired authentication token', 401));
    }

    req.auth = {
      id: payload.id,
      loginAs: payload.loginAs,
    };

    // if (loginAs === '')

      return next();
  } catch (error) {
    return next(new AppError('Invalid or expired authentication token', 401));
  }
};

module.exports = authenticate;

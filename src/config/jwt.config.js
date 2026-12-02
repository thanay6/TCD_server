const AppError = require('../utils/app-error');

const getJwtConfig = () => {
  const { JWT_SECRET, JWT_EXPIRES_IN } = process.env;

  if (!JWT_SECRET || !JWT_EXPIRES_IN) {
    throw new AppError('JWT authentication is not configured', 500);
  }

  return {
    secret: JWT_SECRET,
    expiresIn: JWT_EXPIRES_IN,
    algorithm: 'HS256',
  };
};

module.exports = getJwtConfig;
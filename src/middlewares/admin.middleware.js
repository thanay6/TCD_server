const AppError = require('../utils/app-error');

const authorizeAdmin = (req, res, next) => {
    if (!req.auth || req.auth.loginAs !== 'admin') {
        return next(
            new AppError('Access denied. Admin only.', 403)
        );
    }

    return next();
};

module.exports = authorizeAdmin;
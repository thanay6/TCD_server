const authService = require('../auth/auth.service');
const { successResponse } = require('../../utils/response');

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);

    // Set JWT in response headers
    res.setHeader(
      "Authorization",
      `Bearer ${result.token}`
    );

    // Allow React frontend to access Authorization header
    res.setHeader(
      "Access-Control-Expose-Headers",
      "Authorization"
    );

    // Remove token from response body
    const { token, ...responseData } = result;

    return res.status(200).json(
      successResponse("Login successful", responseData)
    );

  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const { id, loginAs } = req.auth;

    const profile = await authService.getProfile(id, loginAs);

    return res.status(200).json(
      successResponse('Profile fetched successfully', profile)
    );

  }
  catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  getProfile
};
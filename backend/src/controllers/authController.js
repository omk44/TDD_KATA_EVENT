const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

/**
 * Registers a new user account and issues a JWT token.
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
});

/**
 * Authenticates an existing user and issues a JWT token.
 */
const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.status(200).json(result);
});

/**
 * Returns the currently authenticated user's profile.
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = { register, login, getMe };

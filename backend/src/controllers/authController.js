const User = require('../models/User');
const config = require('../config/env');
const { signToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Registers a new user account and issues a JWT token.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, adminCode } = req.body;

  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const role = adminCode && adminCode === config.adminSecret ? 'admin' : 'user';
  const user = await User.create({ name, email: normalizedEmail, password, role });
  const token = signToken({ id: user._id.toString(), role: user.role });

  res.status(201).json({
    user,
    token,
  });
});

module.exports = { register };

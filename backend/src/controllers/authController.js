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

/**
 * Authenticates an existing user and issues a JWT token.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken({ id: user._id.toString(), role: user.role });

  res.status(200).json({
    user,
    token,
  });
});

module.exports = { register, login };

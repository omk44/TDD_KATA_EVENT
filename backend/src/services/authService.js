const User = require('../models/User');
const config = require('../config/env');
const { signToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

/**
 * Registers a new user and returns user + signed JWT.
 */
async function registerUser({ name, email, password, adminCode }) {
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

  return { user, token };
}

/**
 * Authenticates user credentials and returns user + signed JWT.
 */
async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken({ id: user._id.toString(), role: user.role });
  return { user, token };
}

module.exports = { registerUser, loginUser };

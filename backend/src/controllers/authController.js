const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Registers a new user account and issues a JWT token.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password, role: 'user' });
  const token = signToken({ id: user._id.toString(), role: user.role });

  res.status(201).json({
    user,
    token,
  });
});

module.exports = { register };

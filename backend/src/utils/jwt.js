const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Signs a JWT token with the given payload.
 * @param {{ id: string, role: string }} payload
 * @returns {string}
 */
function signToken(payload) {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/**
 * Verifies and decodes a JWT token.
 * @param {string} token
 * @returns {object}
 */
function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

module.exports = { signToken, verifyToken };

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

function signToken(user) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
      issuer: 'smartmart-api',
    }
  );
}

function verifyToken(token) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.verify(token, env.jwtSecret, {
    issuer: 'smartmart-api',
  });
}

module.exports = { signToken, verifyToken };

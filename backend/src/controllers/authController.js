const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { env } = require('../config/env');

function getCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

const register = asyncHandler(async (req, res) => {
  const { full_name, email, phone, password } = req.body;
  const { user, token } = await authService.registerUser({
    full_name,
    email,
    phone,
    password,
  });

  res.cookie('smartmart_token', token, getCookieOptions());
  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { user, token },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser({ email, password });

  res.cookie('smartmart_token', token, getCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: { user, token },
  });
});

const logout = asyncHandler(async (_req, res) => {
  const isProd = env.nodeEnv === 'production';
  res.clearCookie('smartmart_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
};

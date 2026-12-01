const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = 12;

async function registerUser({ full_name, email, phone, password }) {
  const existing = await userModel.findByEmail(email);
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.create({
    full_name: full_name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone ? phone.trim() : null,
    password_hash,
    role: 'customer',
  });

  const token = signToken(user);
  return { user, token };
}

async function loginUser({ email, password }) {
  const userRecord = await userModel.findByEmail(email.trim().toLowerCase());
  if (!userRecord) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, userRecord.password_hash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const { password_hash: _removed, ...user } = userRecord;
  const token = signToken(user);
  return { user, token };
}

async function getCurrentUser(userId) {
  const user = await userModel.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return user;
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};

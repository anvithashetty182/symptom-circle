/**
 * Auth Service — handles all authentication business logic
 */

const crypto = require('crypto');
const User = require('../models/User');
const { generateTokens, generateEmailToken, verifyToken } = require('../utils/jwt');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./email.service');
const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

/**
 * Register a new user
 */
const register = async ({ name, email, password, role = 'patient' }) => {
  // Check for existing user
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error('Email already registered');
    error.statusCode = 409;
    throw error;
  }

  // Create verification token
  const verificationToken = generateEmailToken({ email, purpose: 'verify' });

  const user = await User.create({
    name,
    email,
    password,
    role,
    emailVerificationToken: verificationToken,
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  // Send verification email (non-blocking)
  sendVerificationEmail(user.email, user.name, verificationToken).catch((err) =>
    logger.warn(`Verification email failed: ${err.message}`)
  );

  const { accessToken, refreshToken } = generateTokens(user._id);

  // Store refresh token
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return {
    user: user.toPublicProfile(),
    accessToken,
    refreshToken,
  };
};

/**
 * Login user
 */
const login = async ({ email, password, ip, userAgent }) => {
  const user = await User.findOne({ email }).select('+password +refreshToken');

  if (!user || !(await user.comparePassword(password))) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error('Your account has been deactivated');
    error.statusCode = 403;
    throw error;
  }

  // Update login stats
  user.lastLogin = new Date();
  user.loginCount = (user.loginCount || 0) + 1;

  const { accessToken, refreshToken } = generateTokens(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Audit log
  AuditLog.create({
    user: user._id,
    action: 'LOGIN',
    ip,
    userAgent,
    severity: 'info',
  }).catch(() => {});

  return {
    user: user.toPublicProfile(),
    accessToken,
    refreshToken,
  };
};

/**
 * Refresh access token using refresh token
 */
const refreshTokens = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error('Refresh token required');
    error.statusCode = 401;
    throw error;
  }

  let decoded;
  try {
    decoded = verifyToken(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh'
    );
  } catch {
    const error = new Error('Invalid or expired refresh token');
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) {
    const error = new Error('Refresh token mismatch');
    error.statusCode = 401;
    throw error;
  }

  const tokens = generateTokens(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return tokens;
};

/**
 * Logout — invalidate refresh token
 */
const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

/**
 * Forgot password
 */
const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal whether email exists
    return { message: 'If that email exists, a reset link has been sent.' };
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save({ validateBeforeSave: false });

  sendPasswordResetEmail(user.email, user.name, resetToken).catch((err) =>
    logger.warn(`Reset email failed: ${err.message}`)
  );

  return { message: 'If that email exists, a reset link has been sent.' };
};

/**
 * Reset password using token
 */
const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+password');

  if (!user) {
    const error = new Error('Invalid or expired reset token');
    error.statusCode = 400;
    throw error;
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshToken = undefined; // Invalidate all sessions
  await user.save();

  return { message: 'Password reset successful. Please log in.' };
};

/**
 * Verify email
 */
const verifyEmail = async (token) => {
  let decoded;
  try {
    decoded = verifyToken(token, process.env.JWT_SECRET);
  } catch {
    const error = new Error('Invalid or expired verification link');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ email: decoded.email });
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (user.isEmailVerified) {
    return { message: 'Email already verified.' };
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  return { message: 'Email verified successfully!' };
};

module.exports = { register, login, refreshTokens, logout, forgotPassword, resetPassword, verifyEmail };

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import TraineeProfile from '../models/TraineeProfile.js';
import TrainerProfile from '../models/TrainerProfile.js';
import ApiError from '../utils/ApiError.js';
import { ROLES, USER_STATUS } from '../utils/constants.js';
import { sendEmail } from '../config/email.js';

// Generate access token
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
  );
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );
};

// Register new user (trainee or trainer)
export const signup = async ({ email, password, firstName, lastName, role }) => {
  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('Email already registered');
  }

  // Create user with pending status
  const user = await User.create({
    email,
    passwordHash: password, // Will be hashed by pre-save hook
    firstName,
    lastName,
    role,
    status: USER_STATUS.PENDING,
  });

  // Create corresponding profile
  if (role === ROLES.TRAINEE) {
    await TraineeProfile.create({ userId: user._id });
  } else if (role === ROLES.TRAINER) {
    await TrainerProfile.create({ userId: user._id });
  }

  return {
    message: 'Account created successfully. Please wait for admin approval.',
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
    },
  };
};

// Login
export const login = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Check account status
  if (user.status === USER_STATUS.PENDING) {
    throw ApiError.forbidden(
      'Your account is pending approval. Please wait for admin approval.'
    );
  }

  if (user.status === USER_STATUS.REJECTED) {
    throw ApiError.forbidden(
      'Your account has been rejected. Please contact support.'
    );
  }

  if (user.status === USER_STATUS.DEACTIVATED) {
    throw ApiError.forbidden(
      'Your account has been deactivated. Please contact support.'
    );
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
    },
  };
};

// Refresh token
export const refreshToken = async (userId) => {
  const user = await User.findById(userId);
  if (!user || user.status !== USER_STATUS.ACTIVE) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const accessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  return { accessToken, refreshToken: newRefreshToken };
};

// Forgot password
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal if user exists
    return { message: 'If an account exists, a reset email has been sent.' };
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  user.passwordResetToken = resetToken;
  user.passwordResetExpires = resetTokenExpiry;
  await user.save({ validateBeforeSave: false });

  // Send reset email
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  try {
    await sendEmail({
      to: user.email,
      subject: 'Password Reset - DCBL Portal',
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    });
  } catch (error) {
    console.error('Failed to send reset email:', error.message);
  }

  return { message: 'If an account exists, a reset email has been sent.' };
};

// Reset password
export const resetPassword = async ({ token, password }) => {
  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    throw ApiError.badRequest('Invalid or expired reset token');
  }

  user.passwordHash = password;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  return { message: 'Password reset successful. Please log in.' };
};

// Get current user
export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select('-passwordHash');
  if (!user) {
    throw ApiError.notFound('User not found');
  }
  return user;
};

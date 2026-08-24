import { Router } from 'express';
import { verifyToken, verifyRefreshToken } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import rateLimit from 'express-rate-limit';
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from '../validators/auth.js';
import {
  signup,
  login,
  refresh,
  forgotPassword,
  resetPassword,
  getMe,
} from '../controllers/authController.js';

const router = Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per window
  message: { success: false, message: 'Too many attempts, please try again later' },
});

// Public routes
router.post('/signup', authLimiter, validate(signupSchema), signup);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

// Protected routes
router.post('/refresh', verifyRefreshToken, refresh);
router.get('/me', verifyToken, getMe);

export default router;

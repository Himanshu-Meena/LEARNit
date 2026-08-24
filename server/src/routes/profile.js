import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireAdmin, requireTrainerOrAdmin } from '../middlewares/roleGuard.js';
import validate from '../middlewares/validate.js';
import {
  updateTraineeProfileSchema,
  updateTrainerProfileSchema,
} from '../validators/profile.js';
import {
  getTraineeProfile,
  updateTraineeProfile,
  getTrainerProfile,
  updateTrainerProfile,
  getUserProfile,
  suggestTrainers,
} from '../controllers/profileController.js';

const router = Router();

// Trainee routes
router.get('/trainee', verifyToken, getTraineeProfile);
router.put('/trainee', verifyToken, validate(updateTraineeProfileSchema), updateTraineeProfile);

// Trainer routes
router.get('/trainer', verifyToken, getTrainerProfile);
router.put('/trainer', verifyToken, validate(updateTrainerProfileSchema), updateTrainerProfile);

// Admin/Trainer: view any user's profile
router.get('/user/:userId', verifyToken, getUserProfile);

// Trainer suggestion for competency mapping
router.get('/trainers/suggest', verifyToken, suggestTrainers);

export default router;

import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireTrainee, requireTrainerOrAdmin } from '../middlewares/roleGuard.js';
import validate from '../middlewares/validate.js';
import { submitFeedbackSchema } from '../validators/feedback.js';
import {
  submitFeedback,
  getCourseFeedback,
  getTraineeFeedback,
} from '../controllers/feedbackController.js';

const router = Router();

// Trainee: submit feedback
router.post(
  '/course/:courseId',
  verifyToken,
  requireTrainee,
  validate(submitFeedbackSchema),
  submitFeedback
);

// Trainee: my feedback
router.get('/mine', verifyToken, requireTrainee, getTraineeFeedback);

// Trainer/Admin: course feedback
router.get('/course/:courseId', verifyToken, requireTrainerOrAdmin, getCourseFeedback);

export default router;

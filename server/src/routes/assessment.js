import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireTrainer, requireTrainee } from '../middlewares/roleGuard.js';
import validate from '../middlewares/validate.js';
import { createAssessmentSchema, updateAssessmentSchema } from '../validators/assessment.js';
import {
  createAssessment,
  updateAssessment,
  getAssessmentForTrainee,
  submitAssessment,
  getAssessmentResults,
  getCourseAssessments,
  getTrainerAssessments,
} from '../controllers/assessmentController.js';

const router = Router();

// Trainer routes
router.post('/', verifyToken, requireTrainer, validate(createAssessmentSchema), createAssessment);
router.put('/:id', verifyToken, requireTrainer, validate(updateAssessmentSchema), updateAssessment);
router.get('/results/:id', verifyToken, requireTrainer, getAssessmentResults);
router.get('/mine', verifyToken, requireTrainer, getTrainerAssessments);

// Course assessments (enrollment-gated)
router.get('/course/:courseId', verifyToken, getCourseAssessments);

// Trainee routes
router.get('/:id', verifyToken, requireTrainee, getAssessmentForTrainee);
router.post('/:id/submit', verifyToken, requireTrainee, submitAssessment);

export default router;

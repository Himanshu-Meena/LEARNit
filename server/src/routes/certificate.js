import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireAdmin, requireTrainee } from '../middlewares/roleGuard.js';
import {
  getTraineeCertificates,
  adminIssueCertificate,
  checkAndIssue,
} from '../controllers/certificateController.js';

const router = Router();

// Trainee: my certificates
router.get('/mine', verifyToken, requireTrainee, getTraineeCertificates);

// Trainee: check and auto-issue
router.get('/check/:courseId', verifyToken, requireTrainee, checkAndIssue);

// Admin: manual issue
router.post('/issue/:traineeId/:courseId', verifyToken, requireAdmin, adminIssueCertificate);

export default router;

import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireTrainer } from '../middlewares/roleGuard.js';
import { uploadDocument, uploadVideo } from '../config/cloudinary.js';
import {
  uploadResource,
  getCourseResources,
  deleteResource,
  getTrainerResources,
} from '../controllers/resourceController.js';

const router = Router();

// Trainer: upload resource
router.post(
  '/',
  verifyToken,
  requireTrainer,
  uploadDocument.single('file'),
  uploadResource
);

// Trainer: my resources
router.get('/mine', verifyToken, requireTrainer, getTrainerResources);

// Course resources (enrollment-gated)
router.get('/course/:courseId', verifyToken, getCourseResources);

// Trainer: delete own resource
router.delete('/:id', verifyToken, requireTrainer, deleteResource);

export default router;

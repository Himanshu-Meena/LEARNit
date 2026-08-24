import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireAdmin, requireTrainee, requireTrainer } from '../middlewares/roleGuard.js';
import validate from '../middlewares/validate.js';
import {
  createCourseSchema,
  updateCourseSchema,
} from '../validators/course.js';
import {
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseById,
  getCourseCatalog,
  enrollInCourse,
  getMyEnrollments,
  getTrainerCourses,
  dropEnrollment,
} from '../controllers/courseController.js';

const router = Router();

// Public (authenticated) routes
router.get('/', verifyToken, getCourseCatalog);
router.get('/mine', verifyToken, getTrainerCourses);
router.get('/enrollments', verifyToken, getMyEnrollments);
router.get('/:id', verifyToken, getCourseById);

// Admin routes
router.post('/', verifyToken, requireAdmin, validate(createCourseSchema), createCourse);
router.put('/:id', verifyToken, requireAdmin, validate(updateCourseSchema), updateCourse);
router.delete('/:id', verifyToken, requireAdmin, deleteCourse);

// Trainee routes
router.post('/:id/enroll', verifyToken, requireTrainee, enrollInCourse);
router.delete('/enrollments/:enrollmentId', verifyToken, requireTrainee, dropEnrollment);

export default router;

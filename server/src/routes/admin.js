import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/roleGuard.js';
import {
  getPendingUsers,
  approveUser,
  rejectUser,
  changeUserRole,
  toggleUserStatus,
  getAllUsers,
  getOverviewStats,
  getAssessmentStats,
  getParticipationStats,
} from '../controllers/adminController.js';

const router = Router();

// All admin routes require admin role
router.use(verifyToken, requireAdmin);

// User management
router.get('/users', getAllUsers);
router.get('/users/pending', getPendingUsers);
router.patch('/users/:id/approve', approveUser);
router.patch('/users/:id/reject', rejectUser);
router.patch('/users/:id/role', changeUserRole);
router.patch('/users/:id/status', toggleUserStatus);

// Dashboard analytics
router.get('/stats/overview', getOverviewStats);
router.get('/stats/assessments', getAssessmentStats);
router.get('/stats/participation', getParticipationStats);

export default router;

import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/roleGuard.js';
import validate from '../middlewares/validate.js';
import { createAnnouncementSchema, updateAnnouncementSchema } from '../validators/announcement.js';
import {
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
  getAllAnnouncements,
} from '../controllers/announcementController.js';

const router = Router();

// Public (logged-in) route
router.get('/', verifyToken, getAnnouncements);

// Admin routes
router.get('/all', verifyToken, requireAdmin, getAllAnnouncements);
router.post('/', verifyToken, requireAdmin, validate(createAnnouncementSchema), createAnnouncement);
router.put('/:id', verifyToken, requireAdmin, validate(updateAnnouncementSchema), updateAnnouncement);
router.delete('/:id', verifyToken, requireAdmin, deleteAnnouncement);

export default router;

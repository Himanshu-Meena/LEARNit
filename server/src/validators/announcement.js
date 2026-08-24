import { z } from 'zod';
import { ANNOUNCEMENT_TYPE, TARGET_ROLE } from '../utils/constants.js';

export const createAnnouncementSchema = z.object({
  type: z.enum(Object.values(ANNOUNCEMENT_TYPE)),
  title: z.string().min(1, 'Title is required').max(200),
  body: z.string().min(1, 'Body is required').max(5000),
  targetRole: z.enum(Object.values(TARGET_ROLE)).default(TARGET_ROLE.ALL),
  isPublished: z.boolean().optional().default(true),
});

export const updateAnnouncementSchema = createAnnouncementSchema.partial();

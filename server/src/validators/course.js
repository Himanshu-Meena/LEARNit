import { z } from 'zod';

export const createCourseSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  subject: z.string().min(1, 'Subject is required'),
  category: z.string().max(100).optional(),
  trainerIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid trainer ID')).optional(),
  startDate: z.string().datetime('Invalid start date'),
  endDate: z.string().datetime('Invalid end date'),
  capacity: z.number().int().min(1, 'Capacity must be at least 1').max(1000),
  requirements: z.string().max(1000).optional(),
});

export const updateCourseSchema = createCourseSchema.partial();

export const enrollmentSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid course ID'),
});

export const queryCoursesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().max(200).optional(),
  subject: z.string().max(100).optional(),
  status: z.string().optional(),
  trainer: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
}).passthrough();

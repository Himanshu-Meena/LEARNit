import { z } from 'zod';

const qualificationSchema = z.object({
  degree: z.string().min(1, 'Degree is required'),
  institution: z.string().min(1, 'Institution is required'),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 10).optional(),
  field: z.string().optional(),
});

const experienceSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  position: z.string().min(1, 'Position is required'),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  description: z.string().max(500).optional(),
});

const certificateSchema = z.object({
  name: z.string().min(1, 'Certificate name is required'),
  issuer: z.string().min(1, 'Issuer is required'),
  date: z.string().datetime().optional().nullable(),
  fileUrl: z.string().url().optional().nullable(),
});

export const updateTraineeProfileSchema = z.object({
  bio: z.string().max(500).optional(),
  qualifications: z.array(qualificationSchema).optional(),
  workExperience: z.array(experienceSchema).optional(),
  interests: z.array(z.string().max(50)).optional(),
  skills: z.array(z.string().max(50)).optional(),
  certificates: z.array(certificateSchema).optional(),
  phone: z.string().max(20).optional(),
});

export const updateTrainerProfileSchema = z.object({
  bio: z.string().max(1000).optional(),
  competencies: z.array(z.string().max(100)).optional(),
  yearsOfExperience: z.number().int().min(0).max(60).optional(),
  specializations: z.array(z.string().max(100)).optional(),
  phone: z.string().max(20).optional(),
});

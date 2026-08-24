import { z } from 'zod';

const questionSchema = z.object({
  questionText: z.string().min(1, 'Question text is required').max(1000),
  options: z
    .array(z.string().min(1))
    .min(2, 'At least 2 options required')
    .max(6, 'Maximum 6 options'),
  correctOptionIndex: z.number().int().min(0),
  marks: z.number().int().min(1).default(1),
  explanation: z.string().max(500).optional(),
}).refine(
  (data) => data.correctOptionIndex < data.options.length,
  { message: 'Correct option index must be within options range' }
);

const createAssessmentBase = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid course ID'),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  questions: z.array(questionSchema).min(1, 'At least one question required'),
  deadlineStart: z.string().datetime('Invalid deadline start'),
  deadlineEnd: z.string().datetime('Invalid deadline end'),
  allowMultipleAttempts: z.boolean().optional().default(false),
  maxAttempts: z.number().int().min(1).max(10).optional().default(1),
  showResultsAfterDeadline: z.boolean().optional().default(false),
  passingMarks: z.number().int().min(0).optional(),
});

export const createAssessmentSchema = createAssessmentBase.refine(
  (data) => new Date(data.deadlineEnd) > new Date(data.deadlineStart),
  { message: 'Deadline end must be after deadline start' }
);

export const updateAssessmentSchema = createAssessmentBase.partial().omit({ courseId: true });

export const submitAssessmentSchema = z.object({
  answers: z.array(
    z.object({
      questionIndex: z.number().int().min(0),
      selectedOptionIndex: z.number().int().min(0),
    })
  ).min(1, 'At least one answer required'),
});

import asyncHandler from '../utils/asyncHandler.js';
import * as feedbackService from '../services/feedbackService.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.submitFeedback(
    req.params.courseId,
    req.user.id,
    req.body
  );
  res.status(201).json({ success: true, feedback });
});

export const getCourseFeedback = asyncHandler(async (req, res) => {
  const result = await feedbackService.getCourseFeedback(
    req.params.courseId,
    req.user.id,
    req.user.role
  );
  res.json({ success: true, ...result });
});

export const getTraineeFeedback = asyncHandler(async (req, res) => {
  const feedbacks = await feedbackService.getTraineeFeedback(req.user.id);
  res.json({ success: true, feedbacks });
});

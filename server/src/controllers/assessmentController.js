import asyncHandler from '../utils/asyncHandler.js';
import * as assessmentService from '../services/assessmentService.js';

export const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.createAssessment(req.user.id, req.body);
  res.status(201).json({ success: true, assessment });
});

export const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.updateAssessment(
    req.params.id,
    req.user.id,
    req.body
  );
  res.json({ success: true, assessment });
});

export const getAssessmentForTrainee = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.getAssessmentForTrainee(
    req.params.id,
    req.user.id
  );
  res.json({ success: true, assessment });
});

export const submitAssessment = asyncHandler(async (req, res) => {
  const result = await assessmentService.submitAssessment(
    req.params.id,
    req.user.id,
    req.body.answers
  );
  res.json({ success: true, ...result });
});

export const getAssessmentResults = asyncHandler(async (req, res) => {
  const result = await assessmentService.getAssessmentResults(
    req.params.id,
    req.user.id,
    req.user.role
  );
  res.json({ success: true, ...result });
});

export const getCourseAssessments = asyncHandler(async (req, res) => {
  const assessments = await assessmentService.getCourseAssessments(req.params.courseId);
  res.json({ success: true, assessments });
});

export const getTrainerAssessments = asyncHandler(async (req, res) => {
  const result = await assessmentService.getTrainerAssessments(req.user.id, req.query);
  res.json({ success: true, ...result });
});

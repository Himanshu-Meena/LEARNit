import asyncHandler from '../utils/asyncHandler.js';
import * as courseService from '../services/courseService.js';

export const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.body);
  res.status(201).json({ success: true, course });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await courseService.updateCourse(req.params.id, req.body);
  res.json({ success: true, course });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  const result = await courseService.deleteCourse(req.params.id);
  res.json({ success: true, ...result });
});

export const getCourseById = asyncHandler(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id);
  res.json({ success: true, course });
});

export const getCourseCatalog = asyncHandler(async (req, res) => {
  const result = await courseService.getCourseCatalog(req.query);
  res.json({ success: true, ...result });
});

export const enrollInCourse = asyncHandler(async (req, res) => {
  const enrollment = await courseService.enrollInCourse(req.params.id, req.user.id);
  res.status(201).json({ success: true, enrollment });
});

export const getMyEnrollments = asyncHandler(async (req, res) => {
  const result = await courseService.getMyEnrollments(req.user.id, req.query);
  res.json({ success: true, ...result });
});

export const getTrainerCourses = asyncHandler(async (req, res) => {
  const result = await courseService.getTrainerCourses(req.user.id, req.query);
  res.json({ success: true, ...result });
});

export const dropEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await courseService.dropEnrollment(req.params.enrollmentId, req.user.id);
  res.json({ success: true, enrollment });
});

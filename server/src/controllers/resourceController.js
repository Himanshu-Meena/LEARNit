import asyncHandler from '../utils/asyncHandler.js';
import * as resourceService from '../services/resourceService.js';

export const uploadResource = asyncHandler(async (req, res) => {
  const resource = await resourceService.uploadResource(
    req.user.id,
    req.body,
    req.file
  );
  res.status(201).json({ success: true, resource });
});

export const getCourseResources = asyncHandler(async (req, res) => {
  const resources = await resourceService.getCourseResources(
    req.params.courseId,
    req.user.id,
    req.user.role
  );
  res.json({ success: true, resources });
});

export const deleteResource = asyncHandler(async (req, res) => {
  const result = await resourceService.deleteResource(req.params.id, req.user.id);
  res.json({ success: true, ...result });
});

export const getTrainerResources = asyncHandler(async (req, res) => {
  const result = await resourceService.getTrainerResources(req.user.id, req.query);
  res.json({ success: true, ...result });
});

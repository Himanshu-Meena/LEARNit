import asyncHandler from '../utils/asyncHandler.js';
import * as certificateService from '../services/certificateService.js';

export const getTraineeCertificates = asyncHandler(async (req, res) => {
  const certificates = await certificateService.getTraineeCertificates(req.user.id);
  res.json({ success: true, certificates });
});

export const adminIssueCertificate = asyncHandler(async (req, res) => {
  const certificate = await certificateService.adminIssueCertificate(
    req.params.traineeId,
    req.params.courseId
  );
  res.status(201).json({ success: true, certificate });
});

export const checkAndIssue = asyncHandler(async (req, res) => {
  const certificate = await certificateService.checkAndIssueCertificate(
    req.user.id,
    req.params.courseId
  );
  res.json({ success: true, certificate });
});

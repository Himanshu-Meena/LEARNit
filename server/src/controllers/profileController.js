import asyncHandler from '../utils/asyncHandler.js';
import * as profileService from '../services/profileService.js';

export const getTraineeProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getTraineeProfile(req.user.id);
  res.json({ success: true, profile });
});

export const updateTraineeProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.updateTraineeProfile(req.user.id, req.body);
  res.json({ success: true, profile });
});

export const getTrainerProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getTrainerProfile(req.user.id);
  res.json({ success: true, profile });
});

export const updateTrainerProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.updateTrainerProfile(req.user.id, req.body);
  res.json({ success: true, profile });
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const result = await profileService.getUserProfile(req.params.userId);
  res.json({ success: true, ...result });
});

export const suggestTrainers = asyncHandler(async (req, res) => {
  const trainers = await profileService.suggestTrainers(req.query.subject);
  res.json({ success: true, trainers });
});

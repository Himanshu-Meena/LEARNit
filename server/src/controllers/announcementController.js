import asyncHandler from '../utils/asyncHandler.js';
import * as announcementService from '../services/announcementService.js';

export const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.createAnnouncement(req.user.id, req.body);
  res.status(201).json({ success: true, announcement });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.updateAnnouncement(req.params.id, req.body);
  res.json({ success: true, announcement });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const result = await announcementService.deleteAnnouncement(req.params.id);
  res.json({ success: true, ...result });
});

export const getAnnouncements = asyncHandler(async (req, res) => {
  const result = await announcementService.getAnnouncements(req.user.role, req.query);
  res.json({ success: true, ...result });
});

export const getAllAnnouncements = asyncHandler(async (req, res) => {
  const result = await announcementService.getAllAnnouncements(req.query);
  res.json({ success: true, ...result });
});

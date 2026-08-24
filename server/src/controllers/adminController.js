import asyncHandler from '../utils/asyncHandler.js';
import * as adminService from '../services/adminService.js';

export const getPendingUsers = asyncHandler(async (req, res) => {
  const result = await adminService.getPendingUsers(req.query);
  res.json({ success: true, ...result });
});

export const approveUser = asyncHandler(async (req, res) => {
  const user = await adminService.approveUser(req.params.id);
  res.json({ success: true, user, message: 'User approved successfully' });
});

export const rejectUser = asyncHandler(async (req, res) => {
  const user = await adminService.rejectUser(req.params.id);
  res.json({ success: true, user, message: 'User rejected' });
});

export const changeUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.changeUserRole(req.params.id, req.body.role);
  res.json({ success: true, user });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.toggleUserStatus(req.params.id, req.body.activate);
  res.json({ success: true, user });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const result = await adminService.getAllUsers(req.query);
  res.json({ success: true, ...result });
});

export const getOverviewStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getOverviewStats();
  res.json({ success: true, stats });
});

export const getAssessmentStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getAssessmentStats();
  res.json({ success: true, stats });
});

export const getParticipationStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getParticipationStats();
  res.json({ success: true, stats });
});

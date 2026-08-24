import Announcement from '../models/Announcement.js';
import ApiError from '../utils/ApiError.js';
import { TARGET_ROLE } from '../utils/constants.js';

// Create announcement (admin)
export const createAnnouncement = async (adminId, announcementData) => {
  const announcement = await Announcement.create({
    ...announcementData,
    publishedBy: adminId,
  });
  return announcement;
};

// Update announcement (admin)
export const updateAnnouncement = async (announcementId, updates) => {
  const announcement = await Announcement.findByIdAndUpdate(
    announcementId,
    updates,
    { new: true, runValidators: true }
  );
  if (!announcement) {
    throw ApiError.notFound('Announcement not found');
  }
  return announcement;
};

// Delete announcement (admin)
export const deleteAnnouncement = async (announcementId) => {
  const announcement = await Announcement.findByIdAndDelete(announcementId);
  if (!announcement) {
    throw ApiError.notFound('Announcement not found');
  }
  return { message: 'Announcement deleted successfully' };
};

// Get announcements for logged-in user (filtered by role)
export const getAnnouncements = async (userRole, { page = 1, limit = 10 }) => {
  const query = {
    isPublished: true,
    $or: [
      { targetRole: TARGET_ROLE.ALL },
      { targetRole: userRole },
    ],
  };

  const total = await Announcement.countDocuments(query);
  const announcements = await Announcement.find(query)
    .populate('publishedBy', 'firstName lastName')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    announcements,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

// Get all announcements (admin)
export const getAllAnnouncements = async ({ page = 1, limit = 10 }) => {
  const total = await Announcement.countDocuments();
  const announcements = await Announcement.find()
    .populate('publishedBy', 'firstName lastName')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    announcements,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

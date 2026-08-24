import Resource from '../models/Resource.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';
import cloudinary from '../config/cloudinary.js';

// Upload resource (trainer)
export const uploadResource = async (trainerId, resourceData, file) => {
  // Verify trainer is assigned to this course
  const course = await Course.findById(resourceData.courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  if (!course.trainerIds.includes(trainerId)) {
    throw ApiError.forbidden('You are not assigned to this course');
  }

  const resource = await Resource.create({
    ...resourceData,
    trainerId,
    fileUrl: file.path,
    fileName: file.originalname,
    fileSize: file.size,
    mimeType: file.mimetype,
  });

  return resource;
};

// Get resources for a course (enrollment-gated)
export const getCourseResources = async (courseId, userId, userRole) => {
  // Admin can see all resources
  if (userRole === ROLES.ADMIN) {
    const resources = await Resource.find({ courseId })
      .populate('trainerId', 'firstName lastName');
    return resources;
  }

  // Trainers see resources for their courses
  if (userRole === ROLES.TRAINER) {
    const course = await Course.findById(courseId);
    if (!course || !course.trainerIds.includes(userId)) {
      throw ApiError.forbidden('Access denied');
    }
    const resources = await Resource.find({ courseId })
      .populate('trainerId', 'firstName lastName');
    return resources;
  }

  // Trainees must be enrolled
  const enrollment = await Enrollment.findOne({ courseId, traineeId: userId });
  if (!enrollment) {
    throw ApiError.forbidden('You must be enrolled in this course to access resources');
  }

  const resources = await Resource.find({ courseId })
    .populate('trainerId', 'firstName lastName');
  return resources;
};

// Delete resource (trainer, own resources only)
export const deleteResource = async (resourceId, trainerId) => {
  const resource = await Resource.findById(resourceId);
  if (!resource) {
    throw ApiError.notFound('Resource not found');
  }

  if (resource.trainerId.toString() !== trainerId.toString()) {
    throw ApiError.forbidden('You can only delete your own resources');
  }

  // Delete from Cloudinary
  if (resource.fileUrl) {
    try {
      const publicId = resource.fileUrl.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`dcbl-portal/${publicId}`);
    } catch (error) {
      console.error('Failed to delete from Cloudinary:', error.message);
    }
  }

  await Resource.findByIdAndDelete(resourceId);
  return { message: 'Resource deleted successfully' };
};

// Get trainer's resources across all courses
export const getTrainerResources = async (trainerId, { page = 1, limit = 10 }) => {
  const query = { trainerId };
  const total = await Resource.countDocuments(query);
  const resources = await Resource.find(query)
    .populate('courseId', 'title subject')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    resources,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

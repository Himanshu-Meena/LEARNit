import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { COURSE_STATUS, ENROLLMENT_STATUS, ROLES } from '../utils/constants.js';

// Create course (admin)
export const createCourse = async (courseData) => {
  const course = await Course.create(courseData);
  return course;
};

// Update course (admin)
export const updateCourse = async (courseId, updates) => {
  const course = await Course.findByIdAndUpdate(courseId, updates, {
    new: true,
    runValidators: true,
  });
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  return course;
};

// Delete course (admin)
export const deleteCourse = async (courseId) => {
  const course = await Course.findByIdAndDelete(courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  // Also delete related enrollments
  await Enrollment.deleteMany({ courseId });
  return { message: 'Course deleted successfully' };
};

// Get course by ID
export const getCourseById = async (courseId) => {
  const course = await Course.findById(courseId)
    .populate('trainerIds', 'firstName lastName email avatar');
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  return course;
};

// Get course catalog (with filtering, search, pagination)
export const getCourseCatalog = async ({ page = 1, limit = 10, search, subject, status, trainer }) => {
  const query = {};

  if (search) {
    query.$text = { $search: search };
  }
  if (subject) {
    query.subject = { $regex: new RegExp(subject, 'i') };
  }
  if (status) {
    query.status = status;
  } else {
    query.status = COURSE_STATUS.ACTIVE; // Default to active courses
  }
  if (trainer) {
    query.trainerIds = trainer;
  }

  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate('trainerIds', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    courses,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

// Enroll trainee in course
export const enrollInCourse = async (courseId, traineeId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  if (course.status !== COURSE_STATUS.ACTIVE) {
    throw ApiError.badRequest('Course is not active');
  }

  // Check capacity
  if (course.enrolledCount >= course.capacity) {
    throw ApiError.conflict('Course is at full capacity');
  }

  // Check if already enrolled
  const existingEnrollment = await Enrollment.findOne({ courseId, traineeId });
  if (existingEnrollment) {
    throw ApiError.conflict('Already enrolled in this course');
  }

  // Create enrollment
  const enrollment = await Enrollment.create({
    courseId,
    traineeId,
    status: ENROLLMENT_STATUS.ENROLLED,
  });

  // Increment enrolled count
  await Course.findByIdAndUpdate(courseId, { $inc: { enrolledCount: 1 } });

  return enrollment;
};

// Get trainee's enrollments
export const getMyEnrollments = async (traineeId, { page = 1, limit = 10 }) => {
  const total = await Enrollment.countDocuments({ traineeId });
  const enrollments = await Enrollment.find({ traineeId })
    .populate({
      path: 'courseId',
      populate: { path: 'trainerIds', select: 'firstName lastName email' },
    })
    .sort({ enrolledAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    enrollments,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

// Get courses assigned to trainer
export const getTrainerCourses = async (trainerId, { page = 1, limit = 10 }) => {
  const query = { trainerIds: trainerId };
  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate('trainerIds', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    courses,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

// Drop enrollment
export const dropEnrollment = async (enrollmentId, traineeId) => {
  const enrollment = await Enrollment.findOne({ _id: enrollmentId, traineeId });
  if (!enrollment) {
    throw ApiError.notFound('Enrollment not found');
  }

  enrollment.status = ENROLLMENT_STATUS.DROPPED;
  await enrollment.save();

  // Decrement enrolled count
  await Course.findByIdAndUpdate(enrollment.courseId, { $inc: { enrolledCount: -1 } });

  return enrollment;
};

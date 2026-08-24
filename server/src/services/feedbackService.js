import Feedback from '../models/Feedback.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';

// Submit feedback (trainee)
export const submitFeedback = async (courseId, traineeId, { rating, comment }) => {
  // Check enrollment
  const enrollment = await Enrollment.findOne({ courseId, traineeId });
  if (!enrollment) {
    throw ApiError.badRequest('You must be enrolled in this course to give feedback');
  }

  // Check if already submitted
  const existing = await Feedback.findOne({ courseId, traineeId });
  if (existing) {
    throw ApiError.conflict('You have already submitted feedback for this course');
  }

  const feedback = await Feedback.create({
    courseId,
    traineeId,
    rating,
    comment,
  });

  return feedback;
};

// Get feedback for a course (trainer view - anonymized, admin view - full)
export const getCourseFeedback = async (courseId, userId, userRole) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  // Verify access
  if (userRole === ROLES.TRAINER && !course.trainerIds.includes(userId)) {
    throw ApiError.forbidden('Access denied');
  }

  const feedbacks = await Feedback.find({ courseId })
    .populate('traineeId', userRole === ROLES.ADMIN ? 'firstName lastName email' : '_id');

  // Anonymize for trainers
  const anonymizedFeedbacks = feedbacks.map((fb) => {
    const fbObj = fb.toObject();
    if (userRole === ROLES.TRAINER) {
      fbObj.traineeId = { _id: fbObj.traineeId };
    }
    return fbObj;
  });

  // Calculate average rating
  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, fb) => sum + fb.rating, 0) / feedbacks.length).toFixed(1)
      : 0;

  return {
    feedbacks: anonymizedFeedbacks,
    stats: {
      totalFeedback: feedbacks.length,
      averageRating: parseFloat(avgRating),
    },
  };
};

// Get trainee's feedback summary
export const getTraineeFeedback = async (traineeId) => {
  const feedbacks = await Feedback.find({ traineeId })
    .populate('courseId', 'title subject');
  return feedbacks;
};

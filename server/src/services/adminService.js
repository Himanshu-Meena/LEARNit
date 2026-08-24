import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Certificate from '../models/Certificate.js';
import Assessment from '../models/Assessment.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import ApiError from '../utils/ApiError.js';
import { USER_STATUS, ROLES } from '../utils/constants.js';

// Get pending users
export const getPendingUsers = async ({ page = 1, limit = 10 }) => {
  const query = { status: USER_STATUS.PENDING };
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

// Approve user
export const approveUser = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { status: USER_STATUS.ACTIVE },
    { new: true }
  ).select('-passwordHash');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
};

// Reject user
export const rejectUser = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { status: USER_STATUS.REJECTED },
    { new: true }
  ).select('-passwordHash');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
};

// Change user role
export const changeUserRole = async (userId, newRole) => {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  if (newRole === ROLES.ADMIN) {
    throw ApiError.badRequest('Cannot promote to admin via this endpoint');
  }

  user.role = newRole;
  await user.save();

  return user.toJSON();
};

// Deactivate/activate user
export const toggleUserStatus = async (userId, activate) => {
  const status = activate ? USER_STATUS.ACTIVE : USER_STATUS.DEACTIVATED;
  const user = await User.findByIdAndUpdate(
    userId,
    { status },
    { new: true }
  ).select('-passwordHash');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
};

// Get all users with filtering
export const getAllUsers = async ({ page = 1, limit = 10, role, status, search }) => {
  const query = {};

  if (role) query.role = role;
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { firstName: { $regex: new RegExp(search, 'i') } },
      { lastName: { $regex: new RegExp(search, 'i') } },
      { email: { $regex: new RegExp(search, 'i') } },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

// Dashboard overview stats
export const getOverviewStats = async () => {
  const [
    totalUsers,
    activeUsers,
    pendingUsers,
    totalCourses,
    activeCourses,
    totalEnrollments,
    activeEnrollments,
    completedEnrollments,
    totalCertificates,
    totalAssessments,
    totalAttempts,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: USER_STATUS.ACTIVE }),
    User.countDocuments({ status: USER_STATUS.PENDING }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'active' }),
    Enrollment.countDocuments(),
    Enrollment.countDocuments({ status: 'enrolled' }),
    Enrollment.countDocuments({ status: 'completed' }),
    Certificate.countDocuments(),
    Assessment.countDocuments(),
    AssessmentAttempt.countDocuments(),
  ]);

  return {
    users: { total: totalUsers, active: activeUsers, pending: pendingUsers },
    courses: { total: totalCourses, active: activeCourses },
    enrollments: { total: totalEnrollments, active: activeEnrollments, completed: completedEnrollments },
    certificates: { total: totalCertificates },
    assessments: { total: totalAssessments, attempts: totalAttempts },
  };
};

// Assessment performance stats
export const getAssessmentStats = async () => {
  const stats = await AssessmentAttempt.aggregate([
    {
      $group: {
        _id: null,
        avgScore: { $avg: '$percentage' },
        passRate: {
          $avg: { $cond: ['$passed', 1, 0] },
        },
        totalAttempts: { $sum: 1 },
      },
    },
  ]);

  const byCourse = await AssessmentAttempt.aggregate([
    {
      $lookup: {
        from: 'assessments',
        localField: 'assessmentId',
        foreignField: '_id',
        as: 'assessment',
      },
    },
    { $unwind: '$assessment' },
    {
      $group: {
        _id: '$assessment.courseId',
        avgScore: { $avg: '$percentage' },
        passRate: { $avg: { $cond: ['$passed', 1, 0] } },
        attempts: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'courses',
        localField: '_id',
        foreignField: '_id',
        as: 'course',
      },
    },
    { $unwind: '$course' },
    {
      $project: {
        courseTitle: '$course.title',
        avgScore: { $round: ['$avgScore', 1] },
        passRate: { $round: [{ $multiply: ['$passRate', 100] }, 1] },
        attempts: 1,
      },
    },
  ]);

  return {
    overall: stats[0] || { avgScore: 0, passRate: 0, totalAttempts: 0 },
    byCourse,
  };
};

// Participation stats
export const getParticipationStats = async () => {
  const bySubject = await Enrollment.aggregate([
    {
      $lookup: {
        from: 'courses',
        localField: 'courseId',
        foreignField: '_id',
        as: 'course',
      },
    },
    { $unwind: '$course' },
    {
      $group: {
        _id: '$course.subject',
        totalEnrollments: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        subject: '$_id',
        totalEnrollments: 1,
        completed: 1,
        completionRate: {
          $round: [{ $multiply: [{ $divide: ['$completed', '$totalEnrollments'] }, 100] }, 1],
        },
      },
    },
  ]);

  return { bySubject };
};

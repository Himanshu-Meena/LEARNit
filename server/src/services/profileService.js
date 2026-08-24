import TraineeProfile from '../models/TraineeProfile.js';
import TrainerProfile from '../models/TrainerProfile.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';

// Get trainee profile
export const getTraineeProfile = async (userId) => {
  const profile = await TraineeProfile.findOne({ userId }).populate(
    'userId',
    'firstName lastName email avatar department'
  );
  if (!profile) {
    throw ApiError.notFound('Trainee profile not found');
  }
  return profile;
};

// Update trainee profile
export const updateTraineeProfile = async (userId, updates) => {
  const profile = await TraineeProfile.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!profile) {
    throw ApiError.notFound('Trainee profile not found');
  }

  return profile;
};

// Get trainer profile
export const getTrainerProfile = async (userId) => {
  const profile = await TrainerProfile.findOne({ userId }).populate(
    'userId',
    'firstName lastName email avatar department'
  );
  if (!profile) {
    throw ApiError.notFound('Trainer profile not found');
  }
  return profile;
};

// Update trainer profile
export const updateTrainerProfile = async (userId, updates) => {
  const profile = await TrainerProfile.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!profile) {
    throw ApiError.notFound('Trainer profile not found');
  }

  return profile;
};

// Get any user's profile (admin view)
export const getUserProfile = async (targetUserId) => {
  const user = await User.findById(targetUserId).select('-passwordHash');
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  let profile = null;
  if (user.role === ROLES.TRAINEE) {
    profile = await TraineeProfile.findOne({ userId: targetUserId });
  } else if (user.role === ROLES.TRAINER) {
    profile = await TrainerProfile.findOne({ userId: targetUserId });
  }

  return { user, profile };
};

// Find trainers matching subject competencies (for competency mapping)
export const suggestTrainers = async (subject) => {
  const trainers = await TrainerProfile.find({
    competencies: { $regex: new RegExp(subject, 'i') },
  }).populate('userId', 'firstName lastName email avatar');

  return trainers;
};

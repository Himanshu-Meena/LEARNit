import Assessment from '../models/Assessment.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import ApiError from '../utils/ApiError.js';
import { ENROLLMENT_STATUS, ROLES } from '../utils/constants.js';

// Create assessment (trainer)
export const createAssessment = async (trainerId, assessmentData) => {
  // Verify trainer is assigned to this course
  const course = await Course.findById(assessmentData.courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  if (!course.trainerIds.includes(trainerId)) {
    throw ApiError.forbidden('You are not assigned to this course');
  }

  const assessment = await Assessment.create({
    ...assessmentData,
    trainerId,
  });

  return assessment;
};

// Update assessment (trainer)
export const updateAssessment = async (assessmentId, trainerId, updates) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) {
    throw ApiError.notFound('Assessment not found');
  }

  if (assessment.trainerId.toString() !== trainerId.toString()) {
    throw ApiError.forbidden('You can only edit your own assessments');
  }

  // Don't allow editing after first attempt
  const attempts = await AssessmentAttempt.countDocuments({ assessmentId });
  if (attempts > 0) {
    throw ApiError.badRequest('Cannot edit assessment after attempts have been submitted');
  }

  const updated = await Assessment.findByIdAndUpdate(assessmentId, updates, {
    new: true,
    runValidators: true,
  });

  return updated;
};

// Get assessment for trainee (WITHOUT correct answers)
export const getAssessmentForTrainee = async (assessmentId, traineeId) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) {
    throw ApiError.notFound('Assessment not found');
  }

  // Check enrollment
  const enrollment = await Enrollment.findOne({
    courseId: assessment.courseId,
    traineeId,
  });
  if (!enrollment) {
    throw ApiError.forbidden('You must be enrolled in this course');
  }

  // Check if within deadline
  const now = new Date();
  if (now < assessment.deadlineStart) {
    throw ApiError.badRequest('Assessment has not started yet');
  }
  if (now > assessment.deadlineEnd) {
    throw ApiError.badRequest('Assessment deadline has passed');
  }

  // Check attempt limit
  const attemptCount = await AssessmentAttempt.countDocuments({
    assessmentId,
    traineeId,
  });

  if (!assessment.allowMultipleAttempts && attemptCount > 0) {
    throw ApiError.badRequest('You have already attempted this assessment');
  }

  if (attemptCount >= assessment.maxAttempts) {
    throw ApiError.badRequest('Maximum attempts reached');
  }

  // Strip correct answers before sending to client
  const strippedAssessment = assessment.toObject();
  strippedAssessment.questions = strippedAssessment.questions.map((q) => {
    const { correctOptionIndex, explanation, ...questionData } = q;
    return questionData;
  });
  strippedAssessment.attemptCount = attemptCount;

  return strippedAssessment;
};

// Submit assessment (trainee) - server-side grading
export const submitAssessment = async (assessmentId, traineeId, answers) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) {
    throw ApiError.notFound('Assessment not found');
  }

  // Check enrollment
  const enrollment = await Enrollment.findOne({
    courseId: assessment.courseId,
    traineeId,
  });
  if (!enrollment) {
    throw ApiError.forbidden('You must be enrolled in this course');
  }

  // Check deadline server-side (authoritative)
  const now = new Date();
  if (now > assessment.deadlineEnd) {
    throw ApiError.badRequest('Assessment deadline has passed');
  }

  // Check attempt limit
  const attemptCount = await AssessmentAttempt.countDocuments({
    assessmentId,
    traineeId,
  });

  if (!assessment.allowMultipleAttempts && attemptCount > 0) {
    throw ApiError.badRequest('You have already attempted this assessment');
  }

  if (attemptCount >= assessment.maxAttempts) {
    throw ApiError.badRequest('Maximum attempts reached');
  }

  // Grade server-side (NEVER trust client for correct answers)
  let score = 0;
  assessment.questions.forEach((question, index) => {
    const answer = answers.find((a) => a.questionIndex === index);
    if (answer && answer.selectedOptionIndex === question.correctOptionIndex) {
      score += question.marks;
    }
  });

  const totalMarks = assessment.totalMarks;
  const percentage = Math.round((score / totalMarks) * 100);
  const passed = score >= assessment.passingMarks;

  // Store attempt
  const attempt = await AssessmentAttempt.create({
    assessmentId,
    traineeId,
    answers,
    score,
    totalMarks,
    percentage,
    passed,
    attemptNumber: attemptCount + 1,
  });

  // Update enrollment progress if passed
  if (passed) {
    await Enrollment.findByIdAndUpdate(enrollment._id, {
      status: ENROLLMENT_STATUS.IN_PROGRESS,
    });
  }

  return {
    score,
    totalMarks,
    percentage,
    passed,
    passingMarks: assessment.passingMarks,
    attemptNumber: attemptCount + 1,
  };
};

// Get assessment results (trainer/admin)
export const getAssessmentResults = async (assessmentId, userId, userRole) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) {
    throw ApiError.notFound('Assessment not found');
  }

  // Verify access
  if (userRole === ROLES.TRAINER && assessment.trainerId.toString() !== userId.toString()) {
    throw ApiError.forbidden('Access denied');
  }

  const attempts = await AssessmentAttempt.find({ assessmentId })
    .populate('traineeId', 'firstName lastName email');

  // Calculate aggregate stats
  const totalAttempts = attempts.length;
  const averageScore = totalAttempts > 0
    ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts)
    : 0;
  const passRate = totalAttempts > 0
    ? Math.round((attempts.filter((a) => a.passed).length / totalAttempts) * 100)
    : 0;

  return {
    assessment: {
      id: assessment._id,
      title: assessment.title,
      totalMarks: assessment.totalMarks,
      passingMarks: assessment.passingMarks,
    },
    attempts,
    stats: {
      totalAttempts,
      averageScore,
      passRate,
    },
  };
};

// Get all assessments for a course
export const getCourseAssessments = async (courseId) => {
  const assessments = await Assessment.find({ courseId })
    .populate('trainerId', 'firstName lastName');
  return assessments;
};

// Get assessments created by trainer
export const getTrainerAssessments = async (trainerId, { page = 1, limit = 10 }) => {
  const query = { trainerId };
  const total = await Assessment.countDocuments(query);
  const assessments = await Assessment.find(query)
    .populate('courseId', 'title subject')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return {
    assessments,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

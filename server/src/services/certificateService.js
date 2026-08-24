import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import Certificate from '../models/Certificate.js';
import Assessment from '../models/Assessment.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import Enrollment from '../models/Enrollment.js';
import Feedback from '../models/Feedback.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import cloudinary from '../config/cloudinary.js';

// Generate certificate PDF
const generateCertificatePDF = async (trainee, course) => {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 landscape

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Draw border
  page.drawRectangle({
    x: 30,
    y: 30,
    width: 782,
    height: 535,
    borderColor: rgb(0.2, 0.4, 0.6),
    borderWidth: 2,
  });

  // Title
  page.drawText('CERTIFICATE OF COMPLETION', {
    x: 210,
    y: 480,
    size: 24,
    font: helveticaBold,
    color: rgb(0.1, 0.3, 0.5),
  });

  // Subtitle
  page.drawText('This is to certify that', {
    x: 320,
    y: 420,
    size: 14,
    font: helvetica,
    color: rgb(0.3, 0.3, 0.3),
  });

  // Trainee name
  page.drawText(`${trainee.firstName} ${trainee.lastName}`, {
    x: 220,
    y: 380,
    size: 22,
    font: helveticaBold,
    color: rgb(0.1, 0.3, 0.5),
  });

  // Course completion text
  page.drawText('has successfully completed the course', {
    x: 260,
    y: 340,
    size: 14,
    font: helvetica,
    color: rgb(0.3, 0.3, 0.3),
  });

  // Course title
  page.drawText(course.title, {
    x: 200,
    y: 300,
    size: 18,
    font: helveticaBold,
    color: rgb(0.1, 0.3, 0.5),
  });

  // Date
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  page.drawText(`Date: ${date}`, {
    x: 100,
    y: 200,
    size: 12,
    font: helvetica,
    color: rgb(0.3, 0.3, 0.3),
  });

  // Certificate number
  const certNum = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  page.drawText(`Certificate No: ${certNum}`, {
    x: 100,
    y: 180,
    size: 10,
    font: helvetica,
    color: rgb(0.5, 0.5, 0.5),
  });

  const pdfBytes = await pdfDoc.save();
  return { pdfBytes, certNum };
};

// Upload PDF to Cloudinary
const uploadPDFToCloudinary = async (pdfBytes, certNum) => {
  const base64 = pdfBytes.toString('base64');
  const dataUri = `data:application/pdf;base64,${base64}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'dcbl-portal/certificates',
    resource_type: 'raw',
    public_id: certNum,
  });

  return result.secure_url;
};

// Check completion criteria
const checkCompletionCriteria = async (traineeId, courseId) => {
  const criteria = {
    assessmentPassed: false,
    resourcesViewed: false,
    feedbackGiven: false,
  };

  // Check if any assessment was passed
  const assessments = await Assessment.find({ courseId });
  for (const assessment of assessments) {
    const passedAttempt = await AssessmentAttempt.findOne({
      assessmentId: assessment._id,
      traineeId,
      passed: true,
    });
    if (passedAttempt) {
      criteria.assessmentPassed = true;
      break;
    }
  }

  // Check if feedback was given
  const feedback = await Feedback.findOne({ courseId, traineeId });
  criteria.feedbackGiven = !!feedback;

  // Resources viewed (simplified - check if enrolled)
  const enrollment = await Enrollment.findOne({ courseId, traineeId });
  criteria.resourcesViewed = enrollment && enrollment.progress > 0;

  return criteria;
};

// Auto-issue certificate if criteria met
export const checkAndIssueCertificate = async (traineeId, courseId) => {
  // Check if already issued
  const existing = await Certificate.findOne({ traineeId, courseId });
  if (existing) return existing;

  const criteria = await checkCompletionCriteria(traineeId, courseId);

  // Issue if assessment passed (minimum criterion)
  if (criteria.assessmentPassed) {
    return issueCertificate(traineeId, courseId, criteria);
  }

  return null;
};

// Issue certificate
export const issueCertificate = async (traineeId, courseId, criteria) => {
  const trainee = await User.findById(traineeId);
  const course = await Course.findById(courseId);

  if (!trainee || !course) {
    throw ApiError.notFound('User or course not found');
  }

  // Generate PDF
  const { pdfBytes, certNum } = await generateCertificatePDF(trainee, course);

  // Upload to Cloudinary
  const fileUrl = await uploadPDFToCloudinary(pdfBytes, certNum);

  // Create certificate record
  const certificate = await Certificate.create({
    traineeId,
    courseId,
    fileUrl,
    certificateNumber: certNum,
    criteriaMet: criteria,
  });

  // Update enrollment status
  await Enrollment.findOneAndUpdate(
    { courseId, traineeId },
    { status: 'completed', completedAt: new Date() }
  );

  return certificate;
};

// Get trainee's certificates
export const getTraineeCertificates = async (traineeId) => {
  const certificates = await Certificate.find({ traineeId })
    .populate('courseId', 'title subject');
  return certificates;
};

// Admin manual issue
export const adminIssueCertificate = async (traineeId, courseId) => {
  const criteria = {
    assessmentPassed: true,
    resourcesViewed: true,
    feedbackGiven: true,
  };
  return issueCertificate(traineeId, courseId, criteria);
};

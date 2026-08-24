import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    traineeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    fileUrl: {
      type: String,
      default: null,
    },
    certificateNumber: {
      type: String,
      unique: true,
    },
    criteriaMet: {
      assessmentPassed: { type: Boolean, default: false },
      resourcesViewed: { type: Boolean, default: false },
      feedbackGiven: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

// One certificate per trainee per course
certificateSchema.index({ traineeId: 1, courseId: 1 }, { unique: true });
certificateSchema.index({ traineeId: 1 });

const Certificate = mongoose.model('Certificate', certificateSchema);
export default Certificate;

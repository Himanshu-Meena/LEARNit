import mongoose from 'mongoose';

const traineeProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      maxlength: 500,
      default: '',
    },
    qualifications: [
      {
        degree: { type: String, required: true },
        institution: { type: String, required: true },
        year: { type: Number },
        field: { type: String },
      },
    ],
    workExperience: [
      {
        company: { type: String, required: true },
        position: { type: String, required: true },
        startDate: { type: Date },
        endDate: { type: Date },
        description: { type: String },
      },
    ],
    interests: [
      {
        type: String,
        trim: true,
      },
    ],
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    certificates: [
      {
        name: { type: String, required: true },
        issuer: { type: String, required: true },
        date: { type: Date },
        fileUrl: { type: String },
      },
    ],
    phone: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

traineeProfileSchema.index({ userId: 1 });
traineeProfileSchema.index({ skills: 1 });
traineeProfileSchema.index({ interests: 1 });

// Virtual for profile completeness
traineeProfileSchema.virtual('completeness').get(function () {
  let filled = 0;
  let total = 5; // bio, qualifications, workExperience, interests, skills

  if (this.bio) filled++;
  if (this.qualifications.length > 0) filled++;
  if (this.workExperience.length > 0) filled++;
  if (this.interests.length > 0) filled++;
  if (this.skills.length > 0) filled++;

  return Math.round((filled / total) * 100);
});

traineeProfileSchema.set('toJSON', { virtuals: true });

const TraineeProfile = mongoose.model('TraineeProfile', traineeProfileSchema);
export default TraineeProfile;

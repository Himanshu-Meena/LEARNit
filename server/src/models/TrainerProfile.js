import mongoose from 'mongoose';

const trainerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    competencies: [
      {
        type: String,
        trim: true,
      },
    ],
    yearsOfExperience: {
      type: Number,
      min: 0,
      default: 0,
    },
    specializations: [
      {
        type: String,
        trim: true,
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

trainerProfileSchema.index({ userId: 1 });
trainerProfileSchema.index({ competencies: 1 });

// Virtual for profile completeness
trainerProfileSchema.virtual('completeness').get(function () {
  let filled = 0;
  let total = 3; // bio, competencies, yearsOfExperience

  if (this.bio) filled++;
  if (this.competencies.length > 0) filled++;
  if (this.yearsOfExperience > 0) filled++;

  return Math.round((filled / total) * 100);
});

trainerProfileSchema.set('toJSON', { virtuals: true });

const TrainerProfile = mongoose.model('TrainerProfile', trainerProfileSchema);
export default TrainerProfile;

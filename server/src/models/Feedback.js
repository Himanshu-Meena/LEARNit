import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    traineeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxlength: 1000,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// One feedback per trainee per course
feedbackSchema.index({ courseId: 1, traineeId: 1 }, { unique: true });
feedbackSchema.index({ courseId: 1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;

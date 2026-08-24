import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    maxlength: 1000,
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: (options) => options.length >= 2 && options.length <= 6,
      message: 'Each question must have 2-6 options',
    },
  },
  correctOptionIndex: {
    type: Number,
    required: true,
    min: 0,
  },
  marks: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  explanation: {
    type: String,
    maxlength: 500,
    default: '',
  },
});

const assessmentSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Assessment title is required'],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (questions) => questions.length > 0,
        message: 'Assessment must have at least one question',
      },
    },
    deadlineStart: {
      type: Date,
      required: [true, 'Deadline start is required'],
    },
    deadlineEnd: {
      type: Date,
      required: [true, 'Deadline end is required'],
    },
    allowMultipleAttempts: {
      type: Boolean,
      default: false,
    },
    maxAttempts: {
      type: Number,
      min: 1,
      default: 1,
    },
    showResultsAfterDeadline: {
      type: Boolean,
      default: false,
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    passingMarks: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate total marks before saving
assessmentSchema.pre('save', function (next) {
  if (this.questions && this.questions.length > 0) {
    this.totalMarks = this.questions.reduce((sum, q) => sum + q.marks, 0);
    // Default passing to 40% if not set
    if (this.passingMarks === 0) {
      this.passingMarks = Math.ceil(this.totalMarks * 0.4);
    }
  }
  next();
});

assessmentSchema.index({ courseId: 1 });
assessmentSchema.index({ trainerId: 1 });
assessmentSchema.index({ deadlineEnd: 1 });

const Assessment = mongoose.model('Assessment', assessmentSchema);
export default Assessment;

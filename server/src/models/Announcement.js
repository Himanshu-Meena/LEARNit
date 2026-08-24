import mongoose from 'mongoose';
import { ANNOUNCEMENT_TYPE, TARGET_ROLE } from '../utils/constants.js';

const announcementSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(ANNOUNCEMENT_TYPE),
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      required: [true, 'Body is required'],
      maxlength: 5000,
    },
    targetRole: {
      type: String,
      enum: Object.values(TARGET_ROLE),
      default: TARGET_ROLE.ALL,
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ targetRole: 1, createdAt: -1 });
announcementSchema.index({ type: 1 });

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;

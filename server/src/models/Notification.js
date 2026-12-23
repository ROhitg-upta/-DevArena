import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = Object.freeze([
  'announcement',
  'team_invite',
  'member_joined',
  'member_left',
  'submission_status',
  'score_published',
  'results_published',
  'disqualified',
  'system',
]);

const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60;

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: NOTIFICATION_TYPES,
        message: 'Invalid notification type',
      },
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      maxlength: [120, 'Title must be at most 120 characters'],
    },
    body: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Body must be at most 500 characters'],
    },
    link: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Link is too long'],
    },
    readAt: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

notificationSchema.index({ user: 1, readAt: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: NINETY_DAYS_SECONDS });

export const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export default Notification;

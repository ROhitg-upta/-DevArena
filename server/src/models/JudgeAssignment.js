import mongoose from 'mongoose';

export const JUDGE_ASSIGNMENT_STATUSES = Object.freeze([
  'invited',
  'accepted',
  'declined',
  'completed',
]);

const judgeAssignmentSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon is required'],
      index: true,
    },
    judge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Judge is required'],
      index: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigning user is required'],
    },
    status: {
      type: String,
      enum: {
        values: JUDGE_ASSIGNMENT_STATUSES,
        message: 'Invalid judge assignment status',
      },
      default: 'invited',
      index: true,
    },
    assignAllSubmissions: {
      type: Boolean,
      default: true,
    },
    assignedSubmissions: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Submission' }],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

judgeAssignmentSchema.index({ hackathon: 1, judge: 1 }, { unique: true });

export const JudgeAssignment =
  mongoose.models.JudgeAssignment ||
  mongoose.model('JudgeAssignment', judgeAssignmentSchema);
export default JudgeAssignment;

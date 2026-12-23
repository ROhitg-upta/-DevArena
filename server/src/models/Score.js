import mongoose from 'mongoose';

export const SCORE_STATUSES = Object.freeze(['draft', 'submitted']);

const criterionScoreSchema = new mongoose.Schema(
  {
    criterionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Criterion ID is required'],
    },
    value: {
      type: Number,
      required: [true, 'Score value is required'],
      min: [0, 'Score cannot be negative'],
      max: [100, 'Score cannot exceed 100'],
    },
    comment: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Criterion feedback must be at most 500 characters'],
    },
  },
  { _id: false }
);

export const calculateWeightedTotal = (criteria = [], scoreEntries = []) => {
  const scoreMap = new Map(
    scoreEntries.map((entry) => [String(entry.criterionId), Number(entry.value || 0)])
  );

  const rawTotal = criteria.reduce((sum, criterion) => {
    const criterionId = String(criterion._id ?? criterion.id);
    const value = scoreMap.get(criterionId) ?? 0;
    const maxScore = Number(criterion.maxScore) || 1;
    const weight = Number(criterion.weight) || 0;
    return sum + (value / maxScore) * weight;
  }, 0);

  return Math.round((rawTotal + Number.EPSILON) * 100) / 100;
};

const scoreSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon is required'],
      index: true,
    },
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: [true, 'Submission is required'],
      index: true,
    },
    judge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Judge is required'],
      index: true,
    },
    scores: {
      type: [criterionScoreSchema],
      default: [],
    },
    weightedTotal: {
      type: Number,
      default: 0,
      min: [0, 'Weighted total cannot be negative'],
      max: [100, 'Weighted total cannot exceed 100'],
    },
    feedback: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Feedback must be at most 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: SCORE_STATUSES,
        message: 'Invalid score status',
      },
      default: 'draft',
      index: true,
    },
    submittedAt: {
      type: Date,
      default: null,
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

scoreSchema.index({ submission: 1, judge: 1 }, { unique: true });
scoreSchema.index({ hackathon: 1, status: 1 });

export const Score = mongoose.models.Score || mongoose.model('Score', scoreSchema);
export default Score;

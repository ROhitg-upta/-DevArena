import mongoose from 'mongoose';

export const SUBMISSION_STATUSES = Object.freeze(['draft', 'submitted', 'disqualified']);

const mediaAssetSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: '',
      trim: true,
    },
    publicId: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon is required'],
      index: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team is required'],
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Submitting user is required'],
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Tagline must be at most 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [5000, 'Description must be at most 5000 characters'],
    },
    problemStatement: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Problem statement must be at most 1000 characters'],
    },
    solution: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Solution must be at most 2000 characters'],
    },
    techStack: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => Array.isArray(items) && items.length <= 15,
        message: 'Tech stack cannot exceed 15 items',
      },
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'GitHub URL is too long'],
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Live URL is too long'],
    },
    videoUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Video URL is too long'],
    },
    thumbnail: {
      type: mediaAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    screenshots: {
      type: [mediaAssetSchema],
      default: [],
      validate: {
        validator: (items) => Array.isArray(items) && items.length <= 5,
        message: 'Cannot upload more than 5 screenshots',
      },
    },
    status: {
      type: String,
      enum: {
        values: SUBMISSION_STATUSES,
        message: 'Invalid submission status',
      },
      default: 'draft',
      index: true,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    disqualificationReason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Disqualification reason must be at most 500 characters'],
    },
    disqualifiedAt: {
      type: Date,
      default: null,
    },
    disqualifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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

submissionSchema.index({ team: 1, hackathon: 1 }, { unique: true });
submissionSchema.index({ hackathon: 1, status: 1, submittedAt: -1 });

export const Submission =
  mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
export default Submission;

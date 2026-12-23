import mongoose from 'mongoose';

export const HACKATHON_MODES = Object.freeze(['online', 'offline', 'hybrid']);
export const HACKATHON_STATUSES = Object.freeze(['draft', 'published', 'cancelled', 'completed']);
export const PUBLIC_HACKATHON_STATUSES = Object.freeze(['published', 'cancelled', 'completed']);

const bannerSchema = new mongoose.Schema(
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

const hackathonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [50, 'Description must be at least 50 characters'],
      maxlength: [5000, 'Description must be at most 5000 characters'],
    },
    theme: {
      type: String,
      required: [true, 'Theme is required'],
      trim: true,
      maxlength: [60, 'Theme must be at most 60 characters'],
    },
    mode: {
      type: String,
      required: [true, 'Mode is required'],
      enum: {
        values: HACKATHON_MODES,
        message: 'Mode must be online, offline, or hybrid',
      },
      index: true,
    },
    venue: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Venue must be at most 200 characters'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    minTeamSize: {
      type: Number,
      default: 1,
      min: [1, 'Minimum team size must be at least 1'],
      max: [10, 'Minimum team size must be at most 10'],
    },
    maxTeamSize: {
      type: Number,
      default: 4,
      min: [1, 'Maximum team size must be at least 1'],
      max: [10, 'Maximum team size must be at most 10'],
    },
    prizePool: {
      type: Number,
      default: 0,
      min: [0, 'Prize pool cannot be negative'],
    },
    banner: {
      type: bannerSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer is required'],
      index: true,
    },
    judges: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: HACKATHON_STATUSES,
        message: 'Invalid hackathon status',
      },
      default: 'draft',
      index: true,
    },
    resultsPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    resultsPublishedAt: {
      type: Date,
      default: null,
    },
    rules: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => Array.isArray(items) && items.length <= 20,
        message: 'Rules cannot exceed 20 items',
      },
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => Array.isArray(items) && items.length <= 10,
        message: 'Tags cannot exceed 10 items',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

hackathonSchema.index({ status: 1, startDate: 1 });
hackathonSchema.index({ organizer: 1, createdAt: -1 });
hackathonSchema.index({ tags: 1 });
hackathonSchema.index({ prizePool: -1, createdAt: -1 });

hackathonSchema.virtual('timeframe').get(function getTimeframe() {
  const now = Date.now();
  const start = this.startDate ? new Date(this.startDate).getTime() : 0;
  const end = this.endDate ? new Date(this.endDate).getTime() : 0;
  if (!start || !end) return 'upcoming';
  if (now < start) return 'upcoming';
  if (now > end) return 'past';
  return 'live';
});

hackathonSchema.pre('validate', async function validateBusinessInvariants() {
  if ((this.mode === 'offline' || this.mode === 'hybrid') && !this.venue?.trim()) {
    this.invalidate('venue', 'Venue is required for offline and hybrid hackathons');
  }

  if (this.registrationDeadline && this.startDate && this.registrationDeadline >= this.startDate) {
    this.invalidate('registrationDeadline', 'Registration deadline must be before start date');
  }

  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }

  if (this.minTeamSize > this.maxTeamSize) {
    this.invalidate('minTeamSize', 'Minimum team size cannot exceed maximum team size');
  }
});

export const Hackathon =
  mongoose.models.Hackathon || mongoose.model('Hackathon', hackathonSchema);
export default Hackathon;

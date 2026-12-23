import mongoose from 'mongoose';

export const DEFAULT_RUBRIC_CRITERIA = Object.freeze([
  {
    name: 'Innovation',
    description: 'Originality of the idea and creative approach to the problem.',
    maxScore: 10,
    weight: 25,
  },
  {
    name: 'Technical Execution',
    description: 'Code quality, architecture, complexity, and reliability.',
    maxScore: 10,
    weight: 30,
  },
  {
    name: 'UI/UX',
    description: 'Visual polish, usability, responsiveness, and accessibility.',
    maxScore: 10,
    weight: 20,
  },
  {
    name: 'Impact',
    description: 'Real-world usefulness and alignment with the hackathon theme.',
    maxScore: 10,
    weight: 15,
  },
  {
    name: 'Presentation',
    description: 'Clarity of project documentation, demo flow, and pitch.',
    maxScore: 10,
    weight: 10,
  },
]);

const criterionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Criterion name is required'],
      trim: true,
      minlength: [2, 'Criterion name must be at least 2 characters'],
      maxlength: [60, 'Criterion name must be at most 60 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Criterion description must be at most 300 characters'],
    },
    maxScore: {
      type: Number,
      required: [true, 'Max score is required'],
      min: [1, 'Max score must be at least 1'],
      max: [100, 'Max score must be at most 100'],
      default: 10,
    },
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [1, 'Weight must be at least 1'],
      max: [100, 'Weight must be at most 100'],
    },
  },
  { _id: true }
);

const rubricSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon is required'],
      unique: true,
      index: true,
    },
    criteria: {
      type: [criterionSchema],
      default: () => DEFAULT_RUBRIC_CRITERIA.map((item) => ({ ...item })),
      validate: [
        {
          validator: (items) => Array.isArray(items) && items.length >= 1 && items.length <= 15,
          message: 'Rubric must have between 1 and 15 criteria',
        },
        {
          validator: (items) => {
            const total = items.reduce((sum, item) => sum + Number(item.weight || 0), 0);
            return Math.abs(total - 100) < 0.001;
          },
          message: 'Criteria weights must sum to exactly 100',
        },
      ],
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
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

export const Rubric = mongoose.models.Rubric || mongoose.model('Rubric', rubricSchema);
export default Rubric;

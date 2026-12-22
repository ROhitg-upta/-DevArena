import mongoose from 'mongoose';

export const REGISTRATION_STATUSES = Object.freeze(['registered', 'waitlisted', 'cancelled']);

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon is required'],
      index: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: REGISTRATION_STATUSES,
        message: 'Invalid registration status',
      },
      default: 'registered',
      index: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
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

registrationSchema.index({ user: 1, hackathon: 1 }, { unique: true });
registrationSchema.index({ hackathon: 1, status: 1 });

export const Registration =
  mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
export default Registration;

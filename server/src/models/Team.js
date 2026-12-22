import mongoose from 'mongoose';

export const TEAM_STATUSES = Object.freeze(['forming', 'complete', 'locked']);
export const TEAM_MEMBER_ROLES = Object.freeze(['member', 'co-leader']);

const teamMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    role: {
      type: String,
      enum: {
        values: TEAM_MEMBER_ROLES,
        message: 'Invalid member role',
      },
      default: 'member',
    },
  },
  { _id: false }
);

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      minlength: [3, 'Team name must be at least 3 characters'],
      maxlength: [40, 'Team name must be at most 40 characters'],
    },
    nameLower: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon is required'],
      index: true,
    },
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Team leader is required'],
      index: true,
    },
    members: {
      type: [teamMemberSchema],
      default: [],
    },
    inviteCode: {
      type: String,
      required: [true, 'Invite code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]{6}$/, 'Invite code must be 6 uppercase alphanumeric characters'],
      index: true,
    },
    maxSize: {
      type: Number,
      required: [true, 'Max team size is required'],
      min: [1, 'Max team size must be at least 1'],
      max: [10, 'Max team size must be at most 10'],
    },
    status: {
      type: String,
      enum: {
        values: TEAM_STATUSES,
        message: 'Invalid team status',
      },
      default: 'forming',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        delete ret.nameLower;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.__v;
        delete ret.nameLower;
        return ret;
      },
    },
  }
);

teamSchema.index({ hackathon: 1, nameLower: 1 }, { unique: true });
teamSchema.index({ hackathon: 1, 'members.user': 1 });

teamSchema.pre('validate', async function normalizeTeamName() {
  if (this.name) {
    this.nameLower = this.name.trim().toLowerCase();
  }
  if (this.inviteCode) {
    this.inviteCode = this.inviteCode.trim().toUpperCase();
  }
});

export const Team = mongoose.models.Team || mongoose.model('Team', teamSchema);
export default Team;

import mongoose from 'mongoose';

export const AUDIT_ACTIONS = Object.freeze([
  'user.role_changed',
  'user.deactivated',
  'user.activated',
  'submission.disqualified',
  'hackathon.deleted',
  'hackathon.cancelled',
  'hackathon.published',
  'results.published',
  'score.reopened',
]);

export const AUDIT_ENTITY_TYPES = Object.freeze([
  'user',
  'hackathon',
  'submission',
  'team',
  'score',
  'system',
]);

const TTL_180_DAYS_SECONDS = 180 * 24 * 60 * 60;

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Actor is required'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      enum: {
        values: AUDIT_ACTIONS,
        message: 'Invalid audit action',
      },
      index: true,
    },
    entityType: {
      type: String,
      required: [true, 'Entity type is required'],
      enum: {
        values: AUDIT_ENTITY_TYPES,
        message: 'Invalid entity type',
      },
      index: true,
    },
    entityId: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    ip: {
      type: String,
      default: '',
      trim: true,
      maxlength: 128,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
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

auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: TTL_180_DAYS_SECONDS });
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;

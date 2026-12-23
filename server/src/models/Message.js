import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team is required'],
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sender is required'],
    },
    body: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Message must be at most 1000 characters'],
    },
    editedAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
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

messageSchema.index({ team: 1, createdAt: 1 });
messageSchema.index({ team: 1, _id: -1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
export default Message;

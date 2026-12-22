import mongoose from 'mongoose';

const documentShareSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    role: {
      type: String,
      enum: ['viewer', 'editor'],
      default: 'viewer',
    },
  },
  {
    timestamps: true,
  },
);

documentShareSchema.index(
  {
    documentId: 1,
    userId: 1,
  },
  {
    unique: true,
  },
);

documentShareSchema.index({
  userId: 1,
  createdAt: -1,
});

export const DocumentShare = mongoose.model(
  'DocumentShare',
  documentShareSchema,
);
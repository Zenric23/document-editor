import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
          },
        ],
      },
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    revision: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

documentSchema.index({
  ownerId: 1,
  updatedAt: -1,
});

export const Document = mongoose.model(
  'Document',
  documentSchema,
);
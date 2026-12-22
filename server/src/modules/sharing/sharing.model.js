import mongoose from "mongoose";

const shareSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["viewer", "editor"],
      default: "viewer",
      required: true,
    },
  },
  { timestamps: true },
);

shareSchema.index({ documentId: 1, userId: 1 }, { unique: true });

shareSchema.index({ userId: 1, updatedAt: -1 });

export const DocumentShare = mongoose.model("DocumentShare", shareSchema);

import mongoose from "mongoose";
import { Document } from "../documents/document.model.js";
import { User } from "../users/user.model.js";
import { DocumentShare } from "./sharing.model.js";

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

async function getOwnedDocument(documentId, ownerId) {
  if (!isValidId(documentId)) return null;

  return Document.findOne({
    _id: documentId,
    ownerId,
  });
}

export async function shareDocument({ documentId, ownerId, email, role }) {
  if (!["viewer", "editor"].includes(role)) {
    return { status: "invalid_role" };
  }

  const document = await getOwnedDocument(documentId, ownerId);

  if (!document) {
    return { status: "not_found" };
  }

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  });

  if (!user) {
    return { status: "user_not_found" };
  }

  if (user._id.equals(document.ownerId)) {
    return { status: "cannot_share_with_owner" };
  }

  const share = await DocumentShare.findOneAndUpdate(
    {
      documentId: document._id,
      userId: user._id,
    },
    {
      $set: { role },
      $setOnInsert: {
        documentId: document._id,
        userId: user._id,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).populate("userId", "name email");

  return {
    status: "success",
    share,
  };
}

export async function listDocumentShares({ documentId, ownerId }) {
  const document = await getOwnedDocument(documentId, ownerId);

  if (!document) {
    return { status: "not_found" };
  }

  const shares = await DocumentShare.find({
    documentId: document._id,
  })
    .populate("userId", "name email")
    .sort({ createdAt: -1 });

  return {
    status: "success",
    shares,
  };
}

export async function updateDocumentShare({
  documentId,
  shareId,
  ownerId,
  role,
}) {
  if (!["viewer", "editor"].includes(role)) {
    return { status: "invalid_role" };
  }

  if (!isValidId(shareId)) {
    return { status: "not_found" };
  }

  const document = await getOwnedDocument(documentId, ownerId);

  if (!document) {
    return { status: "not_found" };
  }

  const share = await DocumentShare.findOneAndUpdate(
    {
      _id: shareId,
      documentId: document._id,
    },
    {
      $set: { role },
    },
    {
      new: true,
      runValidators: true,
    },
  ).populate("userId", "name email");

  if (!share) {
    return { status: "not_found" };
  }

  return {
    status: "success",
    share,
  };
}

export async function removeDocumentShare({ documentId, shareId, ownerId }) {
  if (!isValidId(shareId)) {
    return { status: "not_found" };
  }

  const document = await getOwnedDocument(documentId, ownerId);

  if (!document) {
    return { status: "not_found" };
  }

  const share = await DocumentShare.findOneAndDelete({
    _id: shareId,
    documentId: document._id,
  });

  if (!share) {
    return { status: "not_found" };
  }

  return { status: "success" };
}

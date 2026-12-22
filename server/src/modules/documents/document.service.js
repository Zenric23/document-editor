
import mongoose from 'mongoose';
import { Document } from './document.model.js';
import { DocumentShare } from '../sharing/sharing.model.js';

const emptyContent = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
};

export async function getDocumentAccess(documentId, userId) {
  if (!mongoose.isValidObjectId(documentId)) {
    return null;
  }

  const document = await Document.findById(documentId);

  if (!document) return null;

  if (document.ownerId.toString() === userId) {
    return { document, role: 'owner' };
  }

  const share = await DocumentShare.findOne({
    documentId: document._id,
    userId,
  });

  if (!share) return null;

  return { document, role: share.role };
}

export async function listDocuments(userId, view = 'owned') {
  if (view === 'shared') {
    const shares = await DocumentShare.find({ userId })
      .populate({
        path: 'documentId',
        populate: {
          path: 'ownerId',
          select: 'name email',
        },
      })
      .sort({ updatedAt: -1 });

    return shares
      .filter((share) => share.documentId)
      .map((share) => ({
        ...share.documentId.toObject(),
        accessRole: share.role,
      }));
  }

  const documents = await Document.find({ ownerId: userId })
    .sort({ updatedAt: -1 });

  return documents.map((document) => ({
    ...document.toObject(),
    accessRole: 'owner',
  }));
}

export async function createDocument(userId, title) {
  return Document.create({
    title: title?.trim() || 'Untitled document',
    content: emptyContent,
    ownerId: userId,
  });
}

export async function updateDocument(
  documentId,
  userId,
  { title, content, revision },
) {
  const access = await getDocumentAccess(documentId, userId);

  if (!access) return { status: 'not_found' };

  const isOwner = access.role === 'owner';
  const canEdit = isOwner || access.role === 'editor';

  if (!canEdit) return { status: 'forbidden' };

  if (title !== undefined && !isOwner) {
    return { status: 'forbidden' };
  }

  if (
    title === undefined &&
    content === undefined
  ) {
    return { status: 'invalid' };
  }

  if (title !== undefined && (
    typeof title !== 'string' ||
    !title.trim() ||
    title.length > 200
  )) {
    return { status: 'invalid' };
  }

  if (content !== undefined && (
    !content ||
    typeof content !== 'object' ||
    content.type !== 'doc'
  )) {
    return { status: 'invalid' };
  }

  const expectedRevision = Number(revision);

  if (!Number.isInteger(expectedRevision) || expectedRevision < 1) {
    return { status: 'invalid' };
  }

  const update = {};

  if (title !== undefined) update.title = title.trim();
  if (content !== undefined) update.content = content;

  const document = await Document.findOneAndUpdate(
    {
      _id: documentId,
      revision: expectedRevision,
    },
    {
      $set: update,
      $inc: { revision: 1 },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!document) {
    return { status: 'conflict' };
  }

  return { status: 'success', document };
}

export async function deleteDocument(documentId, userId) {
  const access = await getDocumentAccess(documentId, userId);

  if (!access) return { status: 'not_found' };
  if (access.role !== 'owner') return { status: 'forbidden' };

  await Document.deleteOne({ _id: documentId });
  await DocumentShare.deleteMany({ documentId });

  return { status: 'success' };
}

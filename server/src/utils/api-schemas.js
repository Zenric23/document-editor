import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const dateSchema = z.string().datetime();

const populatedUserSchema = z
  .object({
    _id: objectIdSchema,
    name: z.string(),
    email: z.string().email(),
  })
  .passthrough();

const documentOwnerSchema = z.union([
  objectIdSchema,
  populatedUserSchema,
]).nullable();

export const messageResponseSchema = z
  .object({
    message: z.string(),
  })
  .passthrough();

export const userResponseSchema = z
  .object({
    id: objectIdSchema,
    name: z.string(),
    email: z.string().email(),
  })
  .passthrough();

export const documentResponseSchema = z
  .object({
    _id: objectIdSchema,
    title: z.string().min(1).max(200),
    content: z.unknown(),
    ownerId: documentOwnerSchema,
    revision: z.number().int().positive(),
    createdAt: dateSchema,
    updatedAt: dateSchema,
    accessRole: z.enum(["owner", "viewer", "editor"]).optional(),
  })
  .passthrough();

const shareUserSchema = z
  .union([objectIdSchema, populatedUserSchema])
  .nullable();

export const documentShareResponseSchema = z
  .object({
    _id: objectIdSchema,
    documentId: objectIdSchema,
    userId: shareUserSchema,
    role: z.enum(["viewer", "editor"]),
    createdAt: dateSchema,
    updatedAt: dateSchema,
  })
  .passthrough();

export const healthResponseSchema = z
  .object({
    status: z.literal("ok"),
  })
  .passthrough();

export const uploadResponseSchema = z
  .object({
    message: z.string(),
    document: documentResponseSchema,
  })
  .passthrough();

export const documentResponseEnvelopeSchema = z
  .object({
    document: documentResponseSchema,
  })
  .passthrough();

export const documentsResponseSchema = z
  .object({
    documents: z.array(documentResponseSchema),
  })
  .passthrough();

export const sharesResponseSchema = z
  .object({
    shares: z.array(documentShareResponseSchema),
  })
  .passthrough();

export const shareResponseSchema = z
  .object({
    share: documentShareResponseSchema,
  })
  .passthrough();

export const userEnvelopeResponseSchema = z
  .object({
    user: userResponseSchema,
  })
  .passthrough();

import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export const documentShareParamsSchema = z.object({
  documentId: objectIdSchema,
});

export const documentShareIdParamsSchema = documentShareParamsSchema.extend({
  shareId: objectIdSchema,
});

export const createDocumentShareBodySchema = z.object({
  email: z.string().trim().email(),
  role: z.enum(["viewer", "editor"]),
});

export const updateDocumentShareBodySchema = z.object({
  role: z.enum(["viewer", "editor"]),
});


import { z } from 'zod';

export const createDocumentSchema = z.object({
  title: z.string().max(200).optional(),
});

export const updateDocumentSchema = z.object({
  title: z
    .string()
    .max(200)
    .refine((title) => title.trim().length > 0)
    .optional(),
  content: z
    .object({
      type: z.literal('doc'),
      content: z.array(z.any()).optional(),
    })
    .optional(),
  revision: z.coerce.number().int().positive(),
}).refine(({ title, content }) => title !== undefined || content !== undefined);

export const listDocumentsQuerySchema = z.object({
  view: z.enum(['owned', 'shared']).optional(),
});

export const documentParamsSchema = z.object({
  documentId: z.string().regex(/^[a-f\d]{24}$/i),
});


import { z } from 'zod';

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

export const updateDocumentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.object({
    type: z.literal('doc'),
    content: z.array(z.any()).optional(),
  }),
  revision: z.number().int().positive(),
});

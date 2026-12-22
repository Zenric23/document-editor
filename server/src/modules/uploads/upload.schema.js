import { z } from "zod";

export const uploadFileMetadataSchema = z.object({
  filename: z.string().min(1),
});

export const uploadTruncationSchema = z.object({
  truncated: z.boolean().optional().default(false),
});

export const uploadBufferSchema = z.object({
  filename: z.string().min(1),
  buffer: z.instanceof(Buffer),
});

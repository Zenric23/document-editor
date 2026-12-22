import { z } from "zod";

export const demoLoginBodySchema = z.object({
  email: z.string().trim().min(1).email(),
  password: z.string().min(1),
});

export const authTokenPayloadSchema = z.object({
  sub: z.string().regex(/^[a-f\d]{24}$/i),
  email: z.string().email(),
});

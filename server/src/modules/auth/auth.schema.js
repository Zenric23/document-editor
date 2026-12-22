import { z } from "zod";

export const demoLoginBodySchema = z.object({
  email: z.string().trim().min(1).email(),
  password: z.string().min(1),
});

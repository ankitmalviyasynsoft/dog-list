import { z } from "zod";

export const loginBodySchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128, "Password is too long"),
});

export type LoginBody = z.infer<typeof loginBodySchema>;

import { z } from "zod";

const validNameRegex = /^[a-zA-Z0-9\s'-]+$/;

export const breedNameRule = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(80, "Name must be at most 80 characters")
  .regex(validNameRegex, "Only letters, numbers, spaces, hyphens, and apostrophes are allowed");

export const breedFormSchema = z.object({
  name: breedNameRule,
  subBreedsInput: z
    .string()
    .max(2000, "Sub-breed list is too long")
    .refine(
      (val) => {
        if (!val.trim()) return true;
        const items = val
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
        const seen = new Set<string>();
        for (const item of items) {
          if (item.length > 80 || !validNameRegex.test(item)) {
            return false;
          }
          const lower = item.toLowerCase();
          if (seen.has(lower)) {
            return false;
          }
          seen.add(lower);
        }
        return true;
      },
      {
        message:
          "Sub-breeds must be comma-separated valid names (max 80 chars each) with no duplicates",
      }
    ),
});

export const subBreedFormSchema = z.object({
  name: breedNameRule,
});

export const loginFormSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required").max(128, "Password is too long"),
});

export type BreedFormValues = z.infer<typeof breedFormSchema>;
export type SubBreedFormValues = z.infer<typeof subBreedFormSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;

export function parseSubBreedsInput(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

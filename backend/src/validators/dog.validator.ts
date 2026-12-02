import { z } from "zod";

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const objectIdSchema = z
  .string()
  .trim()
  .regex(objectIdRegex, "Invalid MongoDB ObjectId format");

const breedNameSchema = z
  .string()
  .trim()
  .min(1, "Name cannot be empty")
  .max(80, "Name must be at most 80 characters")
  .regex(/^[a-zA-Z0-9\s'-]+$/, "Name contains invalid characters");

export const dogIdParamSchema = z.object({
  id: objectIdSchema,
});

export const subBreedIdParamSchema = z.object({
  id: objectIdSchema,
  subBreedId: objectIdSchema,
});

export const listDogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).default(""),
  sortBy: z.enum(["name", "createdAt", "updatedAt", "subBreedCount"]).default("name"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export const createDogBodySchema = z.object({
  name: breedNameSchema,
  subBreeds: z.array(breedNameSchema).max(100, "Too many sub-breeds").optional().default([]),
});

export const updateDogBodySchema = z.object({
  name: breedNameSchema,
  subBreeds: z.array(breedNameSchema).max(100, "Too many sub-breeds").optional(),
});

export const subBreedBodySchema = z.object({
  name: breedNameSchema,
});

export type DogIdParams = z.infer<typeof dogIdParamSchema>;
export type SubBreedIdParams = z.infer<typeof subBreedIdParamSchema>;
export type ListDogsQuery = z.infer<typeof listDogsQuerySchema>;
export type CreateDogBody = z.infer<typeof createDogBodySchema>;
export type UpdateDogBody = z.infer<typeof updateDogBodySchema>;
export type SubBreedBody = z.infer<typeof subBreedBodySchema>;

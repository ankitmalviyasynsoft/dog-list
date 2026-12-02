import { Types } from "mongoose";
import type { IDog, ISubBreed } from "../models/Dog.model";
import { dogRepository } from "../repositories/dog.repository";
import { AppError } from "../utils/appError";
import { normalizeName, toSlug, trimName } from "../utils/normalize";
import type {
  CreateDogBody,
  ListDogsQuery,
  UpdateDogBody,
} from "../validators/dog.validator";

function buildSubBreeds(names: string[]): ISubBreed[] {
  const seen = new Set<string>();
  const result: ISubBreed[] = [];

  for (const raw of names) {
    const clean = trimName(raw);
    const normalized = normalizeName(raw);

    if (seen.has(normalized)) {
      throw AppError.conflict(`Duplicate sub-breed "${clean}" is not allowed within the same breed`);
    }
    seen.add(normalized);

    result.push({
      _id: new Types.ObjectId(),
      name: clean,
      normalizedName: normalized,
    });
  }

  return result;
}

export const dogService = {
  async listDogs(query: ListDogsQuery) {
    const { items, total, totalBreeds, totalSubBreeds } = await dogRepository.findPaginated(query);
    const totalPages = Math.max(1, Math.ceil(total / query.limit));

    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        totalBreeds,
        totalSubBreeds,
      },
    };
  },

  async getDogById(id: string): Promise<IDog> {
    const dog = await dogRepository.findById(id);
    if (!dog) {
      throw AppError.notFound("Dog breed not found");
    }
    return dog;
  },

  async createDog(input: CreateDogBody): Promise<IDog> {
    const cleanName = trimName(input.name);
    const normalized = normalizeName(input.name);
    const slug = toSlug(input.name);

    if (!slug) {
      throw AppError.badRequest("Breed name must contain at least one letter or number");
    }

    const existing = await dogRepository.findByNormalizedName(normalized);
    if (existing) {
      throw AppError.conflict(`Dog breed "${cleanName}" already exists`);
    }

    const subBreeds = buildSubBreeds(input.subBreeds);

    return dogRepository.create({
      name: cleanName,
      normalizedName: normalized,
      slug,
      subBreeds,
    });
  },

  async updateDog(id: string, input: UpdateDogBody): Promise<IDog> {
    const existingDog = await dogRepository.findById(id);
    if (!existingDog) {
      throw AppError.notFound("Dog breed not found");
    }

    const cleanName = trimName(input.name);
    const normalized = normalizeName(input.name);
    const slug = toSlug(input.name);

    if (!slug) {
      throw AppError.badRequest("Breed name must contain at least one letter or number");
    }

    const duplicate = await dogRepository.findByNormalizedName(normalized, id);
    if (duplicate) {
      throw AppError.conflict(`Dog breed "${cleanName}" already exists`);
    }

    const subBreeds = input.subBreeds !== undefined ? buildSubBreeds(input.subBreeds) : undefined;

    const updated = await dogRepository.updateById(id, {
      name: cleanName,
      normalizedName: normalized,
      slug,
      subBreeds,
    });

    if (!updated) {
      throw AppError.notFound("Dog breed not found");
    }

    return updated;
  },

  async deleteDog(id: string): Promise<{ deletedId: string }> {
    const deleted = await dogRepository.deleteById(id);
    if (!deleted) {
      throw AppError.notFound("Dog breed not found");
    }
    return { deletedId: id };
  },

  async addSubBreed(dogId: string, name: string): Promise<IDog> {
    const dog = await dogRepository.findById(dogId);
    if (!dog) {
      throw AppError.notFound("Dog breed not found");
    }

    const cleanName = trimName(name);
    const normalized = normalizeName(name);

    const exists = dog.subBreeds.some((sub) => sub.normalizedName === normalized);
    if (exists) {
      throw AppError.conflict(`Sub-breed "${cleanName}" already exists for "${dog.name}"`);
    }

    const updated = await dogRepository.addSubBreed(dogId, {
      _id: new Types.ObjectId(),
      name: cleanName,
      normalizedName: normalized,
    });

    if (!updated) {
      throw AppError.notFound("Dog breed not found");
    }

    return updated;
  },

  async updateSubBreed(dogId: string, subBreedId: string, name: string): Promise<IDog> {
    const dog = await dogRepository.findById(dogId);
    if (!dog) {
      throw AppError.notFound("Dog breed not found");
    }

    const target = dog.subBreeds.find((sub) => sub._id.toString() === subBreedId);
    if (!target) {
      throw AppError.notFound("Sub-breed not found");
    }

    const cleanName = trimName(name);
    const normalized = normalizeName(name);

    const duplicate = dog.subBreeds.some(
      (sub) => sub._id.toString() !== subBreedId && sub.normalizedName === normalized
    );
    if (duplicate) {
      throw AppError.conflict(`Sub-breed "${cleanName}" already exists for "${dog.name}"`);
    }

    const updated = await dogRepository.updateSubBreed(dogId, subBreedId, cleanName, normalized);
    if (!updated) {
      throw AppError.notFound("Sub-breed not found");
    }

    return updated;
  },

  async deleteSubBreed(dogId: string, subBreedId: string): Promise<IDog> {
    const dog = await dogRepository.findById(dogId);
    if (!dog) {
      throw AppError.notFound("Dog breed not found");
    }

    const target = dog.subBreeds.find((sub) => sub._id.toString() === subBreedId);
    if (!target) {
      throw AppError.notFound("Sub-breed not found");
    }

    const updated = await dogRepository.deleteSubBreed(dogId, subBreedId);
    if (!updated) {
      throw AppError.notFound("Dog breed not found");
    }

    return updated;
  },
};

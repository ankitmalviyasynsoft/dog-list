import { Types } from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IDog } from "../src/models/Dog.model";
import { dogRepository } from "../src/repositories/dog.repository";
import { dogService } from "../src/services/dog.service";
import { AppError } from "../src/utils/appError";

vi.mock("../src/repositories/dog.repository", () => ({
  dogRepository: {
    findPaginated: vi.fn(),
    findById: vi.fn(),
    findByNormalizedName: vi.fn(),
    create: vi.fn(),
    updateById: vi.fn(),
    deleteById: vi.fn(),
    addSubBreed: vi.fn(),
    updateSubBreed: vi.fn(),
    deleteSubBreed: vi.fn(),
  },
}));

function makeDog(overrides: Partial<IDog> = {}): IDog {
  return {
    _id: new Types.ObjectId(),
    name: "hound",
    normalizedName: "hound",
    slug: "hound",
    subBreeds: [
      {
        _id: new Types.ObjectId(),
        name: "Ibizan",
        normalizedName: "ibizan",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("dogService unit tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a breed with empty sub-breed array and normalized fields", async () => {
    vi.mocked(dogRepository.findByNormalizedName).mockResolvedValue(null);
    vi.mocked(dogRepository.create).mockImplementation(async (data) =>
      makeDog({
        name: data.name,
        normalizedName: data.normalizedName,
        slug: data.slug,
        subBreeds: data.subBreeds,
      })
    );

    const created = await dogService.createDog({ name: "  Pug  ", subBreeds: [] });

    expect(created.name).toBe("Pug");
    expect(created.normalizedName).toBe("pug");
    expect(created.slug).toBe("pug");
    expect(created.subBreeds).toEqual([]);
  });

  it("rejects duplicate breed creation (case-insensitive) with 409", async () => {
    vi.mocked(dogRepository.findByNormalizedName).mockResolvedValue(makeDog({ name: "pug" }));

    await expect(dogService.createDog({ name: "PUG", subBreeds: [] })).rejects.toMatchObject({
      statusCode: 409,
      code: "CONFLICT",
    });
  });

  it("rejects duplicate sub-breeds within the same breed on creation", async () => {
    vi.mocked(dogRepository.findByNormalizedName).mockResolvedValue(null);

    await expect(
      dogService.createDog({ name: "poodle", subBreeds: ["Toy", "toy"] })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("throws 404 when getting, updating, or deleting a non-existent breed", async () => {
    const fakeId = new Types.ObjectId().toString();
    vi.mocked(dogRepository.findById).mockResolvedValue(null);
    vi.mocked(dogRepository.deleteById).mockResolvedValue(null);

    await expect(dogService.getDogById(fakeId)).rejects.toMatchObject({ statusCode: 404 });
    await expect(dogService.updateDog(fakeId, { name: "beagle" })).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(dogService.deleteDog(fakeId)).rejects.toMatchObject({ statusCode: 404 });
  });

  it("rejects adding a duplicate sub-breed (case-insensitive) with 409", async () => {
    const existing = makeDog();
    vi.mocked(dogRepository.findById).mockResolvedValue(existing);

    await expect(dogService.addSubBreed(existing._id.toString(), "ibizan")).rejects.toMatchObject({
      statusCode: 409,
      code: "CONFLICT",
    });
  });

  it("throws 404 when deleting a non-existent sub-breed", async () => {
    const existing = makeDog();
    vi.mocked(dogRepository.findById).mockResolvedValue(existing);

    await expect(
      dogService.deleteSubBreed(existing._id.toString(), new Types.ObjectId().toString())
    ).rejects.toMatchObject({
      statusCode: 404,
      code: "NOT_FOUND",
    });
  });
});

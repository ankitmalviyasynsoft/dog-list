import { Types, type FilterQuery, type PipelineStage } from "mongoose";
import { DogModel, type IDog, type ISubBreed } from "../models/Dog.model";

export interface FindPaginatedParams {
  page: number;
  limit: number;
  search: string;
  sortBy: "name" | "createdAt" | "updatedAt" | "subBreedCount";
  sortOrder: "asc" | "desc";
}

export interface PaginatedDogsResult {
  items: IDog[];
  total: number;
  totalBreeds: number;
  totalSubBreeds: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const dogRepository = {
  async findPaginated(params: FindPaginatedParams): Promise<PaginatedDogsResult> {
    const { page, limit, search, sortBy, sortOrder } = params;
    const skip = (page - 1) * limit;
    const direction: 1 | -1 = sortOrder === "asc" ? 1 : -1;

    const filter: FilterQuery<IDog> = {};
    if (search.length > 0) {
      const escaped = escapeRegex(search.toLowerCase());
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ normalizedName: regex }, { "subBreeds.normalizedName": regex }];
    }

    const statsPromise = DogModel.aggregate<{ totalBreeds: number; totalSubBreeds: number }>([
      {
        $group: {
          _id: null,
          totalBreeds: { $sum: 1 },
          totalSubBreeds: { $sum: { $size: "$subBreeds" } },
        },
      },
    ]);

    if (sortBy === "subBreedCount") {
      const pipeline: PipelineStage[] = [
        { $match: filter },
        { $addFields: { subBreedCount: { $size: "$subBreeds" } } },
        { $sort: { subBreedCount: direction, normalizedName: 1 } },
        {
          $facet: {
            items: [{ $skip: skip }, { $limit: limit }, { $project: { subBreedCount: 0 } }],
            totalCount: [{ $count: "count" }],
          },
        },
      ];

      const [aggResult, stats] = await Promise.all([
        DogModel.aggregate<{ items: IDog[]; totalCount: Array<{ count: number }> }>(pipeline),
        statsPromise,
      ]);

      const first = aggResult[0];
      return {
        items: first?.items ?? [],
        total: first?.totalCount[0]?.count ?? 0,
        totalBreeds: stats[0]?.totalBreeds ?? 0,
        totalSubBreeds: stats[0]?.totalSubBreeds ?? 0,
      };
    }

    const sortField = sortBy === "name" ? "normalizedName" : sortBy;

    const [items, total, stats] = await Promise.all([
      DogModel.find(filter)
        .sort({ [sortField]: direction, normalizedName: 1 })
        .skip(skip)
        .limit(limit)
        .lean<IDog[]>(),
      DogModel.countDocuments(filter),
      statsPromise,
    ]);

    return {
      items,
      total,
      totalBreeds: stats[0]?.totalBreeds ?? 0,
      totalSubBreeds: stats[0]?.totalSubBreeds ?? 0,
    };
  },

  async findById(id: string): Promise<IDog | null> {
    return DogModel.findById(id).lean<IDog | null>();
  },

  async findByNormalizedName(normalizedName: string, excludeId?: string): Promise<IDog | null> {
    const filter: FilterQuery<IDog> = { normalizedName };
    if (excludeId) {
      filter._id = { $ne: new Types.ObjectId(excludeId) };
    }
    return DogModel.findOne(filter).lean<IDog | null>();
  },

  async create(data: {
    name: string;
    normalizedName: string;
    slug: string;
    subBreeds: ISubBreed[];
  }): Promise<IDog> {
    const created = await DogModel.create(data);
    return created.toObject();
  },

  async updateById(
    id: string,
    data: {
      name: string;
      normalizedName: string;
      slug: string;
      subBreeds?: ISubBreed[];
    }
  ): Promise<IDog | null> {
    const updatePayload: Partial<IDog> = {
      name: data.name,
      normalizedName: data.normalizedName,
      slug: data.slug,
    };
    if (data.subBreeds !== undefined) {
      updatePayload.subBreeds = data.subBreeds;
    }

    return DogModel.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).lean<IDog | null>();
  },

  async deleteById(id: string): Promise<IDog | null> {
    return DogModel.findByIdAndDelete(id).lean<IDog | null>();
  },

  async addSubBreed(dogId: string, subBreed: ISubBreed): Promise<IDog | null> {
    return DogModel.findByIdAndUpdate(
      dogId,
      { $push: { subBreeds: subBreed } },
      { new: true, runValidators: true }
    ).lean<IDog | null>();
  },

  async updateSubBreed(
    dogId: string,
    subBreedId: string,
    name: string,
    normalizedName: string
  ): Promise<IDog | null> {
    return DogModel.findOneAndUpdate(
      { _id: dogId, "subBreeds._id": subBreedId },
      {
        $set: {
          "subBreeds.$.name": name,
          "subBreeds.$.normalizedName": normalizedName,
        },
      },
      { new: true, runValidators: true }
    ).lean<IDog | null>();
  },

  async deleteSubBreed(dogId: string, subBreedId: string): Promise<IDog | null> {
    return DogModel.findByIdAndUpdate(
      dogId,
      { $pull: { subBreeds: { _id: new Types.ObjectId(subBreedId) } } },
      { new: true }
    ).lean<IDog | null>();
  },
};

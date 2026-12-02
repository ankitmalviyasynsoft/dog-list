import type { NextFunction, Request, Response } from "express";
import { getValidated } from "../middlewares/validate.middleware";
import { dogService } from "../services/dog.service";
import { sendSuccess } from "../utils/apiResponse";
import type {
  CreateDogBody,
  DogIdParams,
  ListDogsQuery,
  SubBreedBody,
  SubBreedIdParams,
  UpdateDogBody,
} from "../validators/dog.validator";

export const dogController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { query } = getValidated<unknown, unknown, ListDogsQuery>(res);
      const { items, meta } = await dogService.listDogs(query);
      sendSuccess(res, items, 200, { meta });
    } catch (error) {
      next(error);
    }
  },

  async getById(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { params } = getValidated<unknown, DogIdParams>(res);
      const dog = await dogService.getDogById(params.id);
      sendSuccess(res, dog, 200);
    } catch (error) {
      next(error);
    }
  },

  async create(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { body } = getValidated<CreateDogBody>(res);
      const dog = await dogService.createDog(body);
      sendSuccess(res, dog, 201, { message: "Dog breed created successfully" });
    } catch (error) {
      next(error);
    }
  },

  async update(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { body, params } = getValidated<UpdateDogBody, DogIdParams>(res);
      const dog = await dogService.updateDog(params.id, body);
      sendSuccess(res, dog, 200, { message: "Dog breed updated successfully" });
    } catch (error) {
      next(error);
    }
  },

  async remove(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { params } = getValidated<unknown, DogIdParams>(res);
      const result = await dogService.deleteDog(params.id);
      sendSuccess(res, result, 200, { message: "Dog breed deleted successfully" });
    } catch (error) {
      next(error);
    }
  },

  async addSubBreed(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { body, params } = getValidated<SubBreedBody, DogIdParams>(res);
      const dog = await dogService.addSubBreed(params.id, body.name);
      sendSuccess(res, dog, 201, { message: "Sub-breed added successfully" });
    } catch (error) {
      next(error);
    }
  },

  async updateSubBreed(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { body, params } = getValidated<SubBreedBody, SubBreedIdParams>(res);
      const dog = await dogService.updateSubBreed(params.id, params.subBreedId, body.name);
      sendSuccess(res, dog, 200, { message: "Sub-breed updated successfully" });
    } catch (error) {
      next(error);
    }
  },

  async deleteSubBreed(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { params } = getValidated<unknown, SubBreedIdParams>(res);
      const dog = await dogService.deleteSubBreed(params.id, params.subBreedId);
      sendSuccess(res, dog, 200, { message: "Sub-breed deleted successfully" });
    } catch (error) {
      next(error);
    }
  },
};

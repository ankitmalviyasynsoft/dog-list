import { Router } from "express";
import { dogController } from "../controllers/dog.controller";
import { requireAuth, requireRole, verifyCsrf } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createDogBodySchema,
  dogIdParamSchema,
  listDogsQuerySchema,
  subBreedBodySchema,
  subBreedIdParamSchema,
  updateDogBodySchema,
} from "../validators/dog.validator";

export const dogRouter = Router();

const adminMutationGuards = [requireAuth, requireRole("admin"), verifyCsrf] as const;

dogRouter.get("/", validate({ query: listDogsQuerySchema }), dogController.list);
dogRouter.get("/:id", validate({ params: dogIdParamSchema }), dogController.getById);

dogRouter.post(
  "/",
  ...adminMutationGuards,
  validate({ body: createDogBodySchema }),
  dogController.create
);
dogRouter.put(
  "/:id",
  ...adminMutationGuards,
  validate({ params: dogIdParamSchema, body: updateDogBodySchema }),
  dogController.update
);
dogRouter.delete(
  "/:id",
  ...adminMutationGuards,
  validate({ params: dogIdParamSchema }),
  dogController.remove
);

dogRouter.post(
  "/:id/sub-breeds",
  ...adminMutationGuards,
  validate({ params: dogIdParamSchema, body: subBreedBodySchema }),
  dogController.addSubBreed
);
dogRouter.put(
  "/:id/sub-breeds/:subBreedId",
  ...adminMutationGuards,
  validate({ params: subBreedIdParamSchema, body: subBreedBodySchema }),
  dogController.updateSubBreed
);
dogRouter.delete(
  "/:id/sub-breeds/:subBreedId",
  ...adminMutationGuards,
  validate({ params: subBreedIdParamSchema }),
  dogController.deleteSubBreed
);

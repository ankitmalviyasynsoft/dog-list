import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { requireAuth, verifyCsrf } from "../middlewares/auth.middleware";
import { loginRateLimiter } from "../middlewares/rateLimit.middleware";
import { validate } from "../middlewares/validate.middleware";
import { loginBodySchema } from "../validators/auth.validator";

export const authRouter = Router();

authRouter.post(
  "/login",
  loginRateLimiter,
  validate({ body: loginBodySchema }),
  authController.login
);
authRouter.post("/logout", requireAuth, verifyCsrf, authController.logout);
authRouter.get("/me", requireAuth, authController.me);

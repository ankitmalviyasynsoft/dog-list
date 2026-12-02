import type { NextFunction, Request, Response } from "express";
import { getValidated } from "../middlewares/validate.middleware";
import { authService } from "../services/auth.service";
import { sendSuccess } from "../utils/apiResponse";
import { AppError } from "../utils/appError";
import {
  ACCESS_TOKEN_COOKIE,
  CSRF_TOKEN_COOKIE,
  generateCsrfToken,
  getAccessTokenCookieOptions,
  getCsrfCookieOptions,
} from "../utils/jwt";
import type { LoginBody } from "../validators/auth.validator";

export const authController = {
  async login(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { body } = getValidated<LoginBody>(res);
      const { user, accessToken, csrfToken } = await authService.login(body.email, body.password);

      res.cookie(ACCESS_TOKEN_COOKIE, accessToken, getAccessTokenCookieOptions());
      res.cookie(CSRF_TOKEN_COOKIE, csrfToken, getCsrfCookieOptions());

      sendSuccess(res, { user, csrfToken }, 200, { message: "Logged in successfully" });
    } catch (error) {
      next(error);
    }
  },

  async logout(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const accessOpts = getAccessTokenCookieOptions();
      const csrfOpts = getCsrfCookieOptions();

      res.clearCookie(ACCESS_TOKEN_COOKIE, {
        httpOnly: accessOpts.httpOnly,
        secure: accessOpts.secure,
        sameSite: accessOpts.sameSite,
        path: accessOpts.path,
      });
      res.clearCookie(CSRF_TOKEN_COOKIE, {
        httpOnly: csrfOpts.httpOnly,
        secure: csrfOpts.secure,
        sameSite: csrfOpts.sameSite,
        path: csrfOpts.path,
      });

      sendSuccess(res, { loggedOut: true }, 200, { message: "Logged out successfully" });
    } catch (error) {
      next(error);
    }
  },

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw AppError.unauthorized("Authentication required");
      }
      const user = await authService.getCurrentUser(req.user.id);
      let csrfToken = req.cookies?.[CSRF_TOKEN_COOKIE] as string | undefined;
      if (!csrfToken) {
        csrfToken = generateCsrfToken();
        res.cookie(CSRF_TOKEN_COOKIE, csrfToken, getCsrfCookieOptions());
      }
      sendSuccess(res, { user, csrfToken }, 200);
    } catch (error) {
      next(error);
    }
  },
};

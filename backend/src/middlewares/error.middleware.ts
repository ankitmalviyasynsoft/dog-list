import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError } from "../utils/appError";
import { logger } from "../utils/logger";

interface MongoServerError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details,
      },
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: `Invalid identifier format for field "${err.path}"`,
      },
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Database validation failed",
        details,
      },
    });
  }

  const mongoErr = err as MongoServerError;
  if (mongoErr && typeof mongoErr === "object" && mongoErr.code === 11000) {
    const duplicateFields = mongoErr.keyValue ? Object.keys(mongoErr.keyValue) : [];
    return res.status(409).json({
      success: false,
      error: {
        code: "CONFLICT",
        message: "A record with this unique value already exists",
        ...(duplicateFields.length > 0 ? { details: { fields: duplicateFields } } : {}),
      },
    });
  }

  logger.error({ err }, "Unhandled server error");

  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message:
        env.NODE_ENV === "production"
          ? "An unexpected internal error occurred"
          : err instanceof Error
            ? err.message
            : "Unknown internal error",
    },
  });
}

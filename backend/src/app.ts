import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { connectDatabase, isDatabaseConnected } from "./config/database";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import { apiRateLimiter } from "./middlewares/rateLimit.middleware";
import { authRouter } from "./routes/auth.routes";
import { dogRouter } from "./routes/dog.routes";
import { AppError } from "./utils/appError";
import { logger } from "./utils/logger";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  const allowedOrigins = env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const isLocalhostDevOrigin = (origin: string): boolean =>
    env.NODE_ENV === "development" && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin server-to-server or curl/test requests without Origin header
        if (!origin || allowedOrigins.includes(origin) || isLocalhostDevOrigin(origin)) {
          callback(null, true);
          return;
        }
        callback(AppError.forbidden("Origin not allowed by CORS policy"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token"],
    })
  );

  app.use(pinoHttp({ logger }));
  app.use(express.json({ limit: "16kb" }));
  app.use(express.urlencoded({ extended: false, limit: "16kb" }));
  app.use(cookieParser());

  app.use("/api/v1", apiRateLimiter);

  // Ensure MongoDB is connected in serverless environments (reuses warm connection)
  app.use(async (_req, _res, next) => {
    try {
      if (env.NODE_ENV !== "test" && !isDatabaseConnected()) {
        await connectDatabase();
      }
      next();
    } catch (error) {
      next(error);
    }
  });

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        service: "dogs-api-backend",
        status: "running",
        health: "/api/v1/health",
        dogs: "/api/v1/dogs",
      },
    });
  });

  app.get("/api/v1/health", (_req, res) => {
    const dbConnected = isDatabaseConnected();
    res.status(dbConnected ? 200 : 503).json({
      success: dbConnected,
      data: {
        status: dbConnected ? "ok" : "degraded",
        database: dbConnected ? "connected" : "disconnected",
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/dogs", dogRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

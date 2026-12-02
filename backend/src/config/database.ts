import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../utils/logger";

let pendingConnection: Promise<typeof mongoose> | null = null;

export async function connectDatabase(uri: string = env.MONGODB_URI): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!pendingConnection) {
    mongoose.set("strictQuery", true);
    pendingConnection = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      })
      .then((conn) => {
        logger.info({ dbName: conn.connection.name }, "MongoDB connected");
        return conn;
      })
      .catch((error: unknown) => {
        pendingConnection = null;
        throw error;
      });
  }

  await pendingConnection;
}

export async function disconnectDatabase(): Promise<void> {
  pendingConnection = null;
  if (mongoose.connection.readyState === 0) {
    return;
  }
  await mongoose.disconnect();
  logger.info("MongoDB disconnected");
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

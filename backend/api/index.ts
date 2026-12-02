import type { Request, Response } from "express";
import { createApp } from "../src/app";
import { connectDatabase } from "../src/config/database";

const app = createApp();

export default async function handler(req: Request, res: Response): Promise<void> {
  await connectDatabase();
  app(req, res);
}

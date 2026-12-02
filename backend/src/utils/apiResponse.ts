import type { Response } from "express";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  totalBreeds: number;
  totalSubBreeds: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  options?: { meta?: PaginationMeta; message?: string }
): Response {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(options?.meta ? { meta: options.meta } : {}),
    ...(options?.message ? { message: options.message } : {}),
  };
  return res.status(statusCode).json(payload);
}

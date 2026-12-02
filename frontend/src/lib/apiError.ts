import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { ApiErrorResponse } from "@/features/dogs/types";

export function extractApiErrorMessage(
  error: FetchBaseQueryError | SerializedError | unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (!error || typeof error !== "object") {
    return fallback;
  }

  if ("status" in error) {
    const fetchErr = error as FetchBaseQueryError;
    if (fetchErr.data && typeof fetchErr.data === "object") {
      const apiErr = fetchErr.data as Partial<ApiErrorResponse>;
      if (apiErr.error?.message) {
        return apiErr.error.message;
      }
    }
    if (fetchErr.status === "FETCH_ERROR") {
      return "Unable to reach the server. Please check your connection.";
    }
    if (fetchErr.status === 401) {
      return "Please sign in as an administrator to perform this action.";
    }
    if (fetchErr.status === 403) {
      return "Your session or security token expired. Please sign in again.";
    }
  }

  if ("message" in error && typeof (error as SerializedError).message === "string") {
    return (error as SerializedError).message ?? fallback;
  }

  return fallback;
}

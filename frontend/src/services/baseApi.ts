import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getCsrfToken } from "@/lib/csrf";

const rawBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5001").replace(
  /\/+$/,
  ""
);

export const API_V1_BASE_URL = `${rawBaseUrl}/api/v1`;

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_V1_BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        headers.set("X-CSRF-Token", csrfToken);
      }
      return headers;
    },
  }),
  tagTypes: ["Dog", "Auth"],
  endpoints: () => ({}),
});

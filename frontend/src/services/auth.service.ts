import type { ApiSuccessResponse, AuthUser } from "@/features/dogs/types";
import { clearCsrfToken, setCsrfToken } from "@/lib/csrf";
import { baseApi } from "./baseApi";

export interface AuthSessionData {
  user: AuthUser;
  csrfToken?: string;
}

export const authService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<ApiSuccessResponse<AuthSessionData>, void>({
      query: () => "/auth/me",
      providesTags: ["Auth"],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.data.csrfToken) {
            setCsrfToken(data.data.csrfToken);
          }
        } catch {
          clearCsrfToken();
        }
      },
    }),

    login: builder.mutation<
      ApiSuccessResponse<AuthSessionData>,
      { email: string; password: string }
    >({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Auth"],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.data.csrfToken) {
            setCsrfToken(data.data.csrfToken);
          }
        } catch {
          // Handled by caller
        }
      },
    }),

    logout: builder.mutation<ApiSuccessResponse<{ loggedOut: boolean }>, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          clearCsrfToken();
        }
      },
    }),
  }),
});

export const { useGetMeQuery, useLoginMutation, useLogoutMutation } = authService;

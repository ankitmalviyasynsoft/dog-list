import type { ApiSuccessResponse, DogBreed, ListDogsParams } from "@/features/dogs/types";
import { baseApi } from "./baseApi";

export const dogsService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDogs: builder.query<ApiSuccessResponse<DogBreed[]>, ListDogsParams | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.set("page", String(params.page));
        if (params?.limit) queryParams.set("limit", String(params.limit));
        if (params?.search) queryParams.set("search", params.search);
        if (params?.sortBy) queryParams.set("sortBy", params.sortBy);
        if (params?.sortOrder) queryParams.set("sortOrder", params.sortOrder);
        const qs = queryParams.toString();
        return qs ? `/dogs?${qs}` : "/dogs";
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((dog) => ({ type: "Dog" as const, id: dog._id })),
              { type: "Dog" as const, id: "LIST" },
            ]
          : [{ type: "Dog" as const, id: "LIST" }],
    }),

    getDogById: builder.query<ApiSuccessResponse<DogBreed>, string>({
      query: (id) => `/dogs/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Dog", id }],
    }),

    createDog: builder.mutation<
      ApiSuccessResponse<DogBreed>,
      { name: string; subBreeds?: string[] }
    >({
      query: (body) => ({
        url: "/dogs",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Dog", id: "LIST" }],
    }),

    updateDog: builder.mutation<
      ApiSuccessResponse<DogBreed>,
      { id: string; name: string; subBreeds?: string[] }
    >({
      query: ({ id, ...body }) => ({
        url: `/dogs/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Dog", id },
        { type: "Dog", id: "LIST" },
      ],
    }),

    deleteDog: builder.mutation<ApiSuccessResponse<{ deletedId: string }>, string>({
      query: (id) => ({
        url: `/dogs/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Dog", id },
        { type: "Dog", id: "LIST" },
      ],
    }),

    addSubBreed: builder.mutation<ApiSuccessResponse<DogBreed>, { dogId: string; name: string }>({
      query: ({ dogId, name }) => ({
        url: `/dogs/${dogId}/sub-breeds`,
        method: "POST",
        body: { name },
      }),
      invalidatesTags: (_result, _error, { dogId }) => [
        { type: "Dog", id: dogId },
        { type: "Dog", id: "LIST" },
      ],
    }),

    updateSubBreed: builder.mutation<
      ApiSuccessResponse<DogBreed>,
      { dogId: string; subBreedId: string; name: string }
    >({
      query: ({ dogId, subBreedId, name }) => ({
        url: `/dogs/${dogId}/sub-breeds/${subBreedId}`,
        method: "PUT",
        body: { name },
      }),
      invalidatesTags: (_result, _error, { dogId }) => [
        { type: "Dog", id: dogId },
        { type: "Dog", id: "LIST" },
      ],
    }),

    deleteSubBreed: builder.mutation<
      ApiSuccessResponse<DogBreed>,
      { dogId: string; subBreedId: string }
    >({
      query: ({ dogId, subBreedId }) => ({
        url: `/dogs/${dogId}/sub-breeds/${subBreedId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { dogId }) => [
        { type: "Dog", id: dogId },
        { type: "Dog", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetDogsQuery,
  useGetDogByIdQuery,
  useCreateDogMutation,
  useUpdateDogMutation,
  useDeleteDogMutation,
  useAddSubBreedMutation,
  useUpdateSubBreedMutation,
  useDeleteSubBreedMutation,
} = dogsService;

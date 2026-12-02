export interface SubBreed {
  _id: string;
  name: string;
  normalizedName: string;
}

export interface DogBreed {
  _id: string;
  name: string;
  normalizedName: string;
  slug: string;
  subBreeds: SubBreed[];
  createdAt: string;
  updatedAt: string;
}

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

export interface ApiErrorDetail {
  path?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[] | Record<string, unknown>;
  };
}

export type SortField = "name" | "createdAt" | "updatedAt" | "subBreedCount";
export type SortOrder = "asc" | "desc";

export interface ListDogsParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: SortField;
  sortOrder?: SortOrder;
}

export interface AuthUser {
  id: string;
  email: string;
  role: "admin";
}

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SortField, SortOrder } from "./types";

export interface DogsFilterState {
  page: number;
  limit: number;
  search: string;
  sortBy: SortField;
  sortOrder: SortOrder;
}

const initialState: DogsFilterState = {
  page: 1,
  limit: 10,
  search: "",
  sortBy: "name",
  sortOrder: "asc",
};

const dogsSlice = createSlice({
  name: "dogsFilters",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = Math.max(1, action.payload);
    },
    setLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    setSort(state, action: PayloadAction<{ sortBy: SortField; sortOrder: SortOrder }>) {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
      state.page = 1;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const { setPage, setLimit, setSearch, setSort, resetFilters } = dogsSlice.actions;
export const dogsFiltersReducer = dogsSlice.reducer;

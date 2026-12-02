import { configureStore } from "@reduxjs/toolkit";
import { dogsFiltersReducer } from "@/features/dogs/dogsSlice";
import { baseApi } from "@/services/baseApi";

export function makeStore() {
  return configureStore({
    reducer: {
      dogsFilters: dogsFiltersReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

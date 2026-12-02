import { configureStore } from "@reduxjs/toolkit";
import { dogsApi } from "@/features/dogs/dogsApi";
import { dogsFiltersReducer } from "@/features/dogs/dogsSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      dogsFilters: dogsFiltersReducer,
      [dogsApi.reducerPath]: dogsApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(dogsApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

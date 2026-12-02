"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { Toaster } from "sonner";
import { makeStore } from "@/store";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </Provider>
  );
}

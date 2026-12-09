"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Provider as ReduxProvider } from "react-redux";
import type { PaletteMode } from "@mui/material";
import { makeQueryClient } from "@/lib/query/query-client";
import { loadPersistedPreferences, makeStore, persistPreferences, type AppStore } from "@/store";
import { AppProviders as ThemeProviders } from "@/theme/mode-provider";
import { ToastProvider } from "@/components/feedback/toast-provider";

function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState<AppStore>(() => makeStore(loadPersistedPreferences()));

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      persistPreferences(store.getState().tablePreferences);
    });
    return unsubscribe;
  }, [store]);

  return <ReduxProvider store={store}>{children}</ReduxProvider>;
}

function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" ? (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      ) : null}
    </QueryClientProvider>
  );
}

export function Providers({
  children,
  initialMode = "light",
}: {
  children: ReactNode;
  initialMode?: PaletteMode;
}) {
  return (
    <ThemeProviders initialMode={initialMode}>
      <StoreProvider>
        <QueryProvider>
          <ToastProvider>{children}</ToastProvider>
        </QueryProvider>
      </StoreProvider>
    </ThemeProviders>
  );
}

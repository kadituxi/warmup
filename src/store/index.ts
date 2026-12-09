import { configureStore } from "@reduxjs/toolkit";
import { z } from "zod";
import {
  tablePreferencesReducer,
  type TablePreferencesState,
} from "@/store/table-preferences-slice";

const STORAGE_KEY = "toolshop.table-preferences.v1";

const preferenceSchema = z.object({
  density: z.enum(["comfortable", "compact", "spacious"]),
  columnVisibility: z.record(z.string(), z.boolean()),
  columnOrder: z.array(z.string()),
});

const persistedSchema = z.object({
  products: preferenceSchema,
  users: preferenceSchema,
});

export function makeStore(preloadedState?: { tablePreferences: TablePreferencesState }) {
  return configureStore({
    reducer: { tablePreferences: tablePreferencesReducer },
    preloadedState,
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export function loadPersistedPreferences(): { tablePreferences: TablePreferencesState } | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = persistedSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return undefined;
    return { tablePreferences: parsed.data };
  } catch {
    return undefined;
  }
}

export function persistPreferences(state: TablePreferencesState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode/quota). Preferences are optional.
  }
}

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type TableDensity = "comfortable" | "compact" | "spacious";
export type TableId = "products" | "users";

export type TablePreference = {
  density: TableDensity;
  columnVisibility: Record<string, boolean>;
  columnOrder: string[];
};

export type TablePreferencesState = Record<TableId, TablePreference>;

const initialState: TablePreferencesState = {
  products: {
    density: "comfortable",
    columnVisibility: {},
    columnOrder: [],
  },
  users: {
    density: "comfortable",
    columnVisibility: {},
    columnOrder: [],
  },
};

const slice = createSlice({
  name: "tablePreferences",
  initialState,
  reducers: {
    setDensity(
      state,
      action: PayloadAction<{ table: TableId; density: TableDensity }>,
    ) {
      state[action.payload.table].density = action.payload.density;
    },
    setColumnVisibility(
      state,
      action: PayloadAction<{ table: TableId; visibility: Record<string, boolean> }>,
    ) {
      state[action.payload.table].columnVisibility = action.payload.visibility;
    },
    setColumnOrder(state, action: PayloadAction<{ table: TableId; order: string[] }>) {
      state[action.payload.table].columnOrder = action.payload.order;
    },
    resetTablePreferences(state, action: PayloadAction<TableId>) {
      state[action.payload] = initialState[action.payload];
    },
  },
});

export const { setDensity, setColumnVisibility, setColumnOrder, resetTablePreferences } =
  slice.actions;

export const tablePreferencesReducer = slice.reducer;

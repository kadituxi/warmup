"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import type { PaletteMode } from "@mui/material";
import { createAppTheme } from "@/theme";
import { COLOR_MODE_COOKIE } from "@/lib/auth/constants";

type ModeContextValue = {
  mode: PaletteMode;
  setMode: (mode: PaletteMode) => void;
  toggleMode: () => void;
};

const ModeContext = createContext<ModeContextValue | null>(null);

export function useAppMode(): ModeContextValue {
  const context = useContext(ModeContext);
  if (!context) throw new Error("useAppMode must be used inside AppProviders");
  return context;
}

export function AppProviders({
  children,
  initialMode = "light",
}: {
  children: ReactNode;
  initialMode?: PaletteMode;
}) {
  const [mode, setModeState] = useState<PaletteMode>(initialMode);

  const setMode = useCallback((next: PaletteMode) => {
    setModeState(next);
    document.cookie = `${COLOR_MODE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.style.colorScheme = next;
  }, []);

  const toggleMode = useCallback(() => {
    setMode(mode === "light" ? "dark" : "light");
  }, [mode, setMode]);

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const value = useMemo(() => ({ mode, setMode, toggleMode }), [mode, setMode, toggleMode]);

  return (
    <ModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ModeContext.Provider>
  );
}

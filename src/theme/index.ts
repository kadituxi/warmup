import { createTheme, type PaletteMode, type Theme } from "@mui/material/styles";
import { appDimensions, paletteFor, shadows, typography } from "@/theme/tokens";
import { componentOverrides } from "@/theme/components";

export function createAppTheme(mode: PaletteMode = "light"): Theme {
  const base = createTheme({
    palette: paletteFor(mode),
    typography,
    shape: { borderRadius: 8 },
    spacing: 8,
    breakpoints: {
      values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1440 },
    },
    shadows: shadows as unknown as Theme["shadows"],
    app: appDimensions,
  });

  return createTheme(base, {
    components: componentOverrides(base),
  });
}

export { appDimensions, paletteFor, shadows, typography };
export type { AppDimensions, ToolshopPalette } from "@/theme/tokens";

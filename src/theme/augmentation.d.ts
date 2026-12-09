import type { CSSProperties } from "react";
import type { AppDimensions, ToolshopPalette } from "@/theme/tokens";

declare module "@mui/material/styles" {
  interface Palette {
    toolshop: ToolshopPalette;
  }
  interface PaletteOptions {
    toolshop?: ToolshopPalette;
  }
  interface Theme {
    app: AppDimensions;
  }
  interface ThemeOptions {
    app?: AppDimensions;
  }
  interface TypographyVariants {
    mono: CSSProperties;
    fontFamilyMono: string;
    fontFamilyDisplay: string;
  }
  interface TypographyVariantsOptions {
    mono?: CSSProperties;
    fontFamilyMono?: string;
    fontFamilyDisplay?: string;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    mono: true;
  }
}

declare module "@mui/material/Button" {
  interface ButtonPropsVariantOverrides {
    soft: true;
    danger: true;
  }
}

declare module "@mui/material/Chip" {
  interface ChipPropsVariantOverrides {
    status: true;
  }
}

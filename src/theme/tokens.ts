import type { PaletteMode } from "@mui/material";

export type ToolshopPalette = {
  rail: string;
  canvas: string;
  subtle: string;
  raised: string;
  border: string;
  borderStrong: string;
  focusRing: string;
  accentSoft: string;
  successSoft: string;
  warningSoft: string;
  errorSoft: string;
  infoSoft: string;
  navActive: string;
  ink: string;
  muted: string;
};

export type AppDimensions = {
  sidebarWidth: number;
  sidebarCollapsedWidth: number;
  topbarHeight: number;
  contentMaxWidth: number;
  tableRowHeight: number;
  inputHeight: number;
  buttonHeight: number;
};

export const appDimensions: AppDimensions = {
  sidebarWidth: 264,
  sidebarCollapsedWidth: 76,
  topbarHeight: 64,
  contentMaxWidth: 1440,
  tableRowHeight: 54,
  inputHeight: 46,
  buttonHeight: 40,
};

/**
 * Facebook-blue product palette. Cool off-white surfaces, hairlines borrowed
 * from a booking-style booking funnel and a single confident blue (#1877F2)
 * carrying every primary action.
 */
const lightToolshop: ToolshopPalette = {
  rail: "#FFFFFF",
  canvas: "#F0F3F8",
  subtle: "#EDF1F7",
  raised: "#FFFFFF",
  border: "#E2E7EF",
  borderStrong: "#C8D0DC",
  focusRing: "rgba(24, 119, 242, 0.16)",
  accentSoft: "#E8F1FE",
  successSoft: "#E6F6ED",
  warningSoft: "#FFF3DF",
  errorSoft: "#FDECEA",
  infoSoft: "#E8F1FE",
  navActive: "#E8F1FE",
  ink: "#0E1621",
  muted: "#5A6675",
};

const darkToolshop: ToolshopPalette = {
  rail: "#161A20",
  canvas: "#0D1015",
  subtle: "#1C222B",
  raised: "#161B22",
  border: "#262D37",
  borderStrong: "#3A4350",
  focusRing: "rgba(88, 166, 255, 0.32)",
  accentSoft: "#102440",
  successSoft: "#102A1D",
  warningSoft: "#2B2211",
  errorSoft: "#2D1715",
  infoSoft: "#102440",
  navActive: "#132A4C",
  ink: "#E9EEF5",
  muted: "#9AA5B4",
};

export function paletteFor(mode: PaletteMode) {
  const toolshop = mode === "light" ? lightToolshop : darkToolshop;
  return {
    mode,
    primary: {
      main: mode === "light" ? "#1877F2" : "#4599FF",
      light: mode === "light" ? "#4A96F8" : "#7DB9FF",
      dark: mode === "light" ? "#0C5FD1" : "#1877F2",
      contrastText: mode === "light" ? "#FFFFFF" : "#06121F",
    },
    secondary: {
      main: mode === "light" ? "#233A57" : "#C6D5E6",
      light: mode === "light" ? "#38557A" : "#DDE7F2",
      dark: mode === "light" ? "#16283D" : "#A7BAD1",
      contrastText: mode === "light" ? "#FFFFFF" : "#0B1623",
    },
    success: {
      main: mode === "light" ? "#1D8A4E" : "#6FD39B",
      light: mode === "light" ? "#25A45D" : "#9AE3B9",
      dark: mode === "light" ? "#146A3B" : "#4DB97B",
      contrastText: mode === "light" ? "#FFFFFF" : "#06180E",
    },
    warning: {
      main: mode === "light" ? "#B26B00" : "#E8B65B",
      light: mode === "light" ? "#CC820F" : "#F1CE8D",
      dark: mode === "light" ? "#8A5200" : "#C69742",
      contrastText: mode === "light" ? "#FFFFFF" : "#1F1505",
    },
    error: {
      main: mode === "light" ? "#D93025" : "#F08A82",
      light: mode === "light" ? "#E8544A" : "#F5ADA7",
      dark: mode === "light" ? "#B0241D" : "#D96B63",
      contrastText: mode === "light" ? "#FFFFFF" : "#2A0B09",
    },
    info: {
      main: mode === "light" ? "#0B63CE" : "#88BEFF",
      light: mode === "light" ? "#1C78E8" : "#AFD3FF",
      dark: mode === "light" ? "#084C9F" : "#6BA8F5",
      contrastText: mode === "light" ? "#FFFFFF" : "#04182D",
    },
    background: {
      default: toolshop.canvas,
      paper: toolshop.raised,
    },
    text: {
      primary: toolshop.ink,
      secondary: mode === "light" ? "#5A6675" : "#ADB8C6",
      disabled: mode === "light" ? "#98A2B1" : "#707C8B",
    },
    divider: toolshop.border,
    toolshop,
  };
}

export const typography = {
  fontFamily:
    'var(--font-sans), "Manrope", "Segoe UI", system-ui, -apple-system, sans-serif',
  fontFamilyMono:
    'var(--font-mono), "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontFamilyDisplay:
    'var(--font-display), "Bricolage Grotesque", "Manrope", "Segoe UI", system-ui, sans-serif',
  mono: {
    fontFamily:
      'var(--font-mono), "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: "0.8125rem",
    lineHeight: 1.5,
    fontVariantNumeric: "tabular-nums",
  },
  h1: {
    fontFamily:
      'var(--font-display), "Bricolage Grotesque", "Manrope", system-ui, sans-serif',
    fontSize: "clamp(2.125rem, 1.5rem + 2.2vw, 3.25rem)",
    lineHeight: 1.04,
    fontWeight: 600,
    letterSpacing: "-0.035em",
  },
  h2: {
    fontFamily:
      'var(--font-display), "Bricolage Grotesque", "Manrope", system-ui, sans-serif',
    fontSize: "1.75rem",
    lineHeight: 1.1,
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  h3: {
    fontSize: "1.0625rem",
    lineHeight: 1.35,
    fontWeight: 700,
    letterSpacing: "-0.016em",
  },
  h4: {
    fontSize: "0.9375rem",
    lineHeight: 1.45,
    fontWeight: 700,
    letterSpacing: "-0.012em",
  },
  h5: { fontSize: "0.875rem", lineHeight: 1.5, fontWeight: 700 },
  h6: { fontSize: "0.8125rem", lineHeight: 1.5, fontWeight: 700 },
  subtitle1: { fontSize: "0.875rem", lineHeight: 1.55, fontWeight: 500 },
  subtitle2: { fontSize: "0.8125rem", lineHeight: 1.5, fontWeight: 600 },
  body1: { fontSize: "0.9375rem", lineHeight: 1.65, fontWeight: 400 },
  body2: { fontSize: "0.8125rem", lineHeight: 1.6, fontWeight: 400 },
  caption: { fontSize: "0.75rem", lineHeight: 1.5, fontWeight: 500 },
  overline: {
    fontSize: "0.6875rem",
    lineHeight: 1.4,
    fontWeight: 700,
    letterSpacing: "0.14em",
    textTransform: "uppercase" as const,
  },
  button: {
    fontSize: "0.8125rem",
    lineHeight: 1.5,
    fontWeight: 700,
    letterSpacing: "0.01em",
    textTransform: "none" as const,
  },
};

/**
 * Cool blue-tinted elevation ramp. The tone tracks the palette's ink so cards
 * cast shadows that feel like depth rather than haze.
 */
function buildShadows() {
  const tone = "15, 35, 66";
  return [
    "none",
    ...Array.from({ length: 24 }, (_, index) => {
      const level = index + 1;
      const y = Math.round(1 + level * 1.35);
      const blur = Math.round(2 + level * 4.1);
      const spread = level > 6 ? -Math.round((level - 6) * 1.4) : 0;
      const alpha = Math.min(0.05 + level * 0.017, 0.33).toFixed(3);
      return spread
        ? `0 ${y}px ${blur}px ${spread}px rgba(${tone}, ${alpha})`
        : `0 ${y}px ${blur}px rgba(${tone}, ${alpha})`;
    }),
  ] as const;
}

export const shadows = buildShadows();

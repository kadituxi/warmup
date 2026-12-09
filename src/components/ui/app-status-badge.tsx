"use client";

import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";

export type StatusTone = "success" | "warning" | "error" | "info" | "neutral" | "accent";

const toneMap: Record<StatusTone, { bg: string; fg: string; border: string; dot: string }> = {
  success: { bg: "toolshop.successSoft", fg: "success.main", border: "success.main", dot: "success.main" },
  warning: { bg: "toolshop.warningSoft", fg: "warning.main", border: "warning.main", dot: "warning.main" },
  error: { bg: "toolshop.errorSoft", fg: "error.main", border: "error.main", dot: "error.main" },
  info: { bg: "toolshop.infoSoft", fg: "info.main", border: "info.main", dot: "info.main" },
  neutral: { bg: "toolshop.subtle", fg: "text.secondary", border: "toolshop.borderStrong", dot: "text.disabled" },
  accent: { bg: "toolshop.accentSoft", fg: "primary.main", border: "primary.main", dot: "primary.main" },
};

export function AppStatusBadge({
  label,
  tone = "neutral",
  dot = true,
}: {
  label: string;
  tone?: StatusTone;
  dot?: boolean;
}) {
  const theme = useTheme();
  const colors = toneMap[tone];
  const resolve = (token: string): string => {
    if (token.startsWith("toolshop.")) {
      return theme.palette.toolshop[token.replace("toolshop.", "") as keyof typeof theme.palette.toolshop];
    }
    const [group, key] = token.split(".") as [keyof typeof theme.palette, string];
    const value = theme.palette[group];
    if (typeof value === "object" && value !== null && key in value) {
      return String((value as Record<string, unknown>)[key]);
    }
    return theme.palette.text.secondary;
  };

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        height: 22,
        px: 0.875,
        borderRadius: "5px",
        border: "1px solid",
        borderColor: resolve(colors.border),
        bgcolor: resolve(colors.bg),
        color: resolve(colors.fg),
        fontSize: "0.6875rem",
        fontWeight: 600,
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      {dot ? (
        <Box
          component="span"
          aria-hidden
          sx={{ width: 5, height: 5, borderRadius: "50%", bgcolor: resolve(colors.dot), flexShrink: 0 }}
        />
      ) : null}
      {label}
    </Box>
  );
}

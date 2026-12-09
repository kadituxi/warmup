import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export function MetricStrip({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" },
        borderTop: 1,
        borderBottom: 1,
        borderColor: "toolshop.border",
        "& > *": {
          borderLeft: 1,
          borderColor: "toolshop.border",
        },
        "& > *:first-of-type": { borderLeft: { xs: 0, md: 1 } },
        "& > *:nth-of-type(odd)": { borderLeft: { xs: 0, md: 1 } },
        "& > *:nth-of-type(n + 3)": {
          borderTop: { xs: 1, md: 0 },
        },
      }}
    >
      {children}
    </Box>
  );
}

export function Metric({
  label,
  value,
  detail,
  emphasis = false,
  index,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  emphasis?: boolean;
  index?: string;
}) {
  return (
    <Box sx={{ px: { xs: 1.75, md: 3 }, py: { xs: 2, md: 3 }, minWidth: 0, position: "relative" }}>
      {index ? (
        <Typography
          aria-hidden
          sx={{
            position: "absolute",
            top: { xs: 14, md: 20 },
            right: { xs: 14, md: 22 },
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.625rem",
            color: "text.disabled",
            letterSpacing: "0.08em",
          }}
        >
          {index}
        </Typography>
      ) : null}
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: "block", mb: 1.25, letterSpacing: "0.13em", fontSize: "0.625rem" }}
      >
        {label}
      </Typography>
      <Typography
        component="p"
        sx={{
          fontFamily: "var(--font-display), Georgia, serif",
          fontSize: { xs: "1.75rem", md: "2.25rem" },
          fontWeight: 500,
          letterSpacing: "-0.035em",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          color: emphasis ? "primary.main" : "text.primary",
        }}
      >
        {value}
      </Typography>
      {detail ? (
        <Typography
          variant="caption"
          color="text.secondary"
          component="p"
          sx={{ mt: 1.25, display: "block", lineHeight: 1.5, pr: 2 }}
        >
          {detail}
        </Typography>
      ) : null}
    </Box>
  );
}

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/**
 * Atelier seal mark: a hairline double ring with a centred "T". Reads as a
 * maker's stamp rather than a generic rounded app tile.
 */
export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <Box
      component="svg"
      role="img"
      aria-label="Toolshop"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      sx={{ display: "block", flexShrink: 0 }}
    >
      <circle cx="16" cy="16" r="14.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="16"
        cy="16"
        r="11"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.4"
      />
      <path
        d="M10.25 11.5h11.5M16 11.5V22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
      <circle cx="16" cy="24.5" r="0.9" fill="currentColor" opacity="0.55" />
    </Box>
  );
}

export function BrandLockup({
  compact = false,
  subtitle = "Consola de operações",
}: {
  compact?: boolean;
  subtitle?: string;
}) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
      <Box sx={{ color: "primary.main", display: "flex" }}>
        <BrandMark size={compact ? 28 : 34} />
      </Box>
      {!compact ? (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="span"
            sx={{
              display: "block",
              fontFamily: "var(--font-display), Georgia, serif",
              fontWeight: 600,
              fontSize: "1.25rem",
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "text.primary",
            }}
          >
            toolshop
          </Typography>
          <Typography
            component="span"
            sx={{
              display: "block",
              fontSize: "0.5625rem",
              fontWeight: 600,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "text.secondary",
              mt: 0.35,
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </Typography>
        </Box>
      ) : null}
    </Box>
  );
}

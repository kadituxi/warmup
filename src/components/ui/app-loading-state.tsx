"use client";

import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";

export function AppLoadingState({
  label = "A carregar",
  variant = "rows",
  rows = 6,
}: {
  label?: string;
  variant?: "rows" | "cards" | "form";
  rows?: number;
}) {
  if (variant === "cards") {
    return (
      <Box aria-busy="true" aria-label={label}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
            gap: 2,
          }}
        >
          {Array.from({ length: rows }).map((_, index) => (
            <Box key={index} sx={{ border: 1, borderColor: "toolshop.border", borderRadius: 2, p: 1.5 }}>
              <Skeleton variant="rounded" height={170} />
              <Skeleton width="70%" sx={{ mt: 1.5 }} />
              <Skeleton width="40%" />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  if (variant === "form") {
    return (
      <Box aria-busy="true" aria-label={label}>
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={40} />
          <Skeleton variant="rounded" height={40} />
          <Skeleton variant="rounded" height={120} />
          <Skeleton variant="rounded" height={40} width="35%" />
        </Stack>
      </Box>
    );
  }

  return (
    <Box aria-busy="true" aria-label={label} sx={{ py: 1 }}>
      {Array.from({ length: rows }).map((_, index) => (
        <Box
          key={index}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            py: 1.5,
            borderBottom: index === rows - 1 ? 0 : 1,
            borderColor: "divider",
          }}
        >
          <Skeleton variant="rounded" width={38} height={38} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width={`${55 + ((index * 7) % 25)}%`} />
            <Skeleton width="30%" height={14} />
          </Box>
          <Skeleton width={64} />
        </Box>
      ))}
      <Typography variant="caption" color="text.secondary" sx={{ position: "absolute", left: -9999 }}>
        {label}
      </Typography>
    </Box>
  );
}

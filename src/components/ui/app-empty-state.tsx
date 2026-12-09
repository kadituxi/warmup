"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export function AppEmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        py: compact ? 4 : 7,
        px: 3,
      }}
    >
      {icon ? (
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "10px",
            display: "grid",
            placeItems: "center",
            bgcolor: "toolshop.subtle",
            color: "text.secondary",
            mb: 2,
            "& svg": { fontSize: 22 },
          }}
        >
          {icon}
        </Box>
      ) : null}
      <Typography variant="h3" component="h2" sx={{ fontSize: "1rem" }}>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 380 }}>
          {description}
        </Typography>
      ) : null}
      {action ? <Box sx={{ mt: 2.5 }}>{action}</Box> : null}
    </Box>
  );
}

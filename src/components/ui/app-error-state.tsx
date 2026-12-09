"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import type { ReactNode } from "react";

export function AppErrorState({
  title = "Não foi possível carregar esta vista",
  message,
  onRetry,
  retryLabel = "Tentar novamente",
  action,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
}) {
  return (
    <Box
      role="alert"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        py: 7,
        px: 3,
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: "10px",
          display: "grid",
          placeItems: "center",
          bgcolor: "toolshop.errorSoft",
          color: "error.main",
          mb: 2,
        }}
      >
        <ErrorOutlineIcon fontSize="small" />
      </Box>
      <Typography variant="h3" component="h2" sx={{ fontSize: "1rem" }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 420 }}>
        {message}
      </Typography>
      <Box sx={{ mt: 2.5, display: "flex", gap: 1 }}>
        {onRetry ? (
          <Button variant="outlined" onClick={onRetry}>
            {retryLabel}
          </Button>
        ) : null}
        {action}
      </Box>
    </Box>
  );
}

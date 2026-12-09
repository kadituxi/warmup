"use client";

import { forwardRef } from "react";
import Button, { type ButtonProps } from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

export type AppButtonProps = ButtonProps & {
  loading?: boolean;
};

export const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(function AppButton(
  { loading = false, disabled, startIcon, children, ...rest },
  ref,
) {
  return (
    <Button
      ref={ref}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={14} color="inherit" /> : startIcon}
      {...rest}
    >
      {children}
    </Button>
  );
});

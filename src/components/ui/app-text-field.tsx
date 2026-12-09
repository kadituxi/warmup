"use client";

import { forwardRef } from "react";
import TextField, { type TextFieldProps } from "@mui/material/TextField";

export type AppTextFieldProps = TextFieldProps & {
  helperText?: React.ReactNode;
};

export const AppTextField = forwardRef<HTMLInputElement, AppTextFieldProps>(
  function AppTextField({ helperText, slotProps, ...rest }, ref) {
    return (
      <TextField
        ref={ref}
        helperText={helperText}
        slotProps={slotProps}
        {...rest}
      />
    );
  },
);

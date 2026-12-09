"use client";

import MenuItem from "@mui/material/MenuItem";
import TextField, { type TextFieldProps } from "@mui/material/TextField";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type AppSelectProps = Omit<TextFieldProps, "select" | "children"> & {
  options: SelectOption[];
  placeholder?: string;
};

export function AppSelect({ options, placeholder, ...rest }: AppSelectProps) {
  return (
    <TextField
      select
      SelectProps={{ displayEmpty: true }}
      {...rest}
      slotProps={{ ...rest.slotProps, select: { displayEmpty: true } }}
    >
      {placeholder ? (
        <MenuItem value="" disabled={rest.required}>
          {placeholder}
        </MenuItem>
      ) : null}
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

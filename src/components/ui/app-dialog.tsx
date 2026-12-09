"use client";

import { useId, type ReactNode } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import CloseIcon from "@mui/icons-material/Close";
import type { DialogProps } from "@mui/material/Dialog";

export type AppDialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  maxWidth?: DialogProps["maxWidth"];
  fullWidth?: boolean;
  disableClose?: boolean;
};

export function AppDialog({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  actions,
  maxWidth = "sm",
  fullWidth = true,
  disableClose = false,
}: AppDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open={open}
      onClose={disableClose ? undefined : (_event, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") onClose();
      }}
      fullWidth={fullWidth}
      maxWidth={maxWidth}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      slotProps={{ paper: { sx: { overflow: "visible" } } }}
    >
      <DialogTitle id={titleId} sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, pr: 6 }}>
        {icon ? <Box sx={{ color: "primary.main", display: "flex", mt: 0.125 }}>{icon}</Box> : null}
        <Box sx={{ minWidth: 0 }}>{title}</Box>
        {!disableClose ? (
          <IconButton
            aria-label="Fechar diálogo"
            onClick={onClose}
            size="small"
            sx={{ position: "absolute", right: 12, top: 12 }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        ) : null}
      </DialogTitle>
      {description || children ? (
        <DialogContent>
          {description ? (
            <DialogContentText id={descriptionId} sx={{ mb: children ? 2 : 0 }}>
              {description}
            </DialogContentText>
          ) : null}
          {children}
        </DialogContent>
      ) : null}
      {actions ? <DialogActions>{actions}</DialogActions> : null}
    </Dialog>
  );
}

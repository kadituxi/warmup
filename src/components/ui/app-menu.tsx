"use client";

import { useState, type MouseEvent } from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Divider from "@mui/material/Divider";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import type { ReactNode } from "react";

export type AppMenuAction = {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
};

export function AppMenu({
  actions,
  label = "Abrir ações",
  size = "small",
}: {
  actions: AppMenuAction[];
  label?: string;
  size?: "small" | "medium";
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const open = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchor(event.currentTarget);
  };
  const close = () => setAnchor(null);

  return (
    <>
      <IconButton aria-label={label} size={size} onClick={open}>
        <MoreHorizIcon fontSize="small" />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        onClick={(event) => event.stopPropagation()}
      >
        {actions.map((action) => [
          action.dividerBefore ? <Divider key={`${action.label}-divider`} sx={{ my: 0.5 }} /> : null,
          <MenuItem
            key={action.label}
            disabled={action.disabled}
            onClick={() => {
              close();
              action.onClick();
            }}
            sx={action.danger ? { color: "error.main", "& svg": { color: "error.main" } } : undefined}
          >
            {action.icon ? <ListItemIcon>{action.icon}</ListItemIcon> : null}
            {action.label}
          </MenuItem>,
        ])}
      </Menu>
    </>
  );
}

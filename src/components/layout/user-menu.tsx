"use client";

import { useState, type MouseEvent } from "react";
import NextLink from "next/link";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Divider from "@mui/material/Divider";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Typography from "@mui/material/Typography";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { fullName, isAdmin, type User } from "@/types/domain";
import { logoutAction } from "@/features/auth/actions";

function initials(user: User): string {
  return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
}

export function UserMenu({ user }: { user: User }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = (event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget);
  const close = () => setAnchor(null);

  return (
    <>
      <ButtonBase
        onClick={open}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-label={`Menu da conta de ${fullName(user)}`}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 0.75,
          py: 0.5,
          borderRadius: "6px",
          "&:hover": { bgcolor: "toolshop.subtle" },
        }}
      >
        <Avatar variant="rounded" sx={{ width: 30, height: 30, fontSize: "0.6875rem", borderRadius: "3px" }}>{initials(user)}</Avatar>
        <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left", minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 600,
              lineHeight: 1.25,
              maxWidth: 150,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {fullName(user)}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2, display: "block" }}>
            {isAdmin(user) ? "Administrador" : "Cliente"}
          </Typography>
        </Box>
        <KeyboardArrowDownIcon sx={{ fontSize: 16, color: "text.secondary" }} />
      </ButtonBase>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { minWidth: 220 } } }}
      >
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600 }}>{fullName(user)}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            {user.email}
          </Typography>
        </Box>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem component={NextLink} href="/profile" onClick={close}>
          <ListItemIcon>
            <PersonOutlineIcon fontSize="small" />
          </ListItemIcon>
          Perfil e segurança
        </MenuItem>
        <MenuItem component={NextLink} href="/catalogue" onClick={close}>
          <ListItemIcon>
            <StorefrontOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Ver catálogo
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <Box component="form" action={logoutAction}>
          <MenuItem component="button" type="submit" sx={{ width: "calc(100% - 8px)", color: "error.main" }}>
            <ListItemIcon sx={{ color: "error.main" }}>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            Terminar sessão
          </MenuItem>
        </Box>
      </Menu>
    </>
  );
}

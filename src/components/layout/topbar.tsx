"use client";

import { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import MenuIcon from "@mui/icons-material/Menu";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import SearchIcon from "@mui/icons-material/Search";
import type { User } from "@/types/domain";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { CommandPalette } from "@/components/layout/command-palette";

export function Topbar({
  user,
  onOpenNav,
  collapsed,
  onToggleCollapsed,
}: {
  user: User;
  onOpenNav: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          bgcolor: "toolshop.rail",
          borderBottom: 1,
          borderColor: "toolshop.border",
          zIndex: (theme) => theme.zIndex.appBar,
        }}
      >
        <Toolbar sx={{ gap: 1, px: { xs: 1.5, md: 2.5 }, minHeight: { xs: 56, md: 60 } }}>
          <IconButton
            aria-label="Abrir navegação"
            onClick={onOpenNav}
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            <MenuIcon sx={{ fontSize: 20 }} />
          </IconButton>

          <Tooltip title={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"}>
            <IconButton
              aria-label={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"}
              onClick={onToggleCollapsed}
              sx={{ display: { xs: "none", md: "inline-flex" } }}
            >
              <MenuOpenIcon sx={{ fontSize: 19, transform: collapsed ? "rotate(180deg)" : "none" }} />
            </IconButton>
          </Tooltip>

          <ButtonBase
            onClick={() => setPaletteOpen(true)}
            aria-label="Procurar no Toolshop"
            aria-keyshortcuts="Control+K Meta+K"
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1,
              width: { sm: 280, lg: 380 },
              height: 36,
              px: 1.25,
              border: 1,
              borderColor: "toolshop.border",
              borderRadius: "3px",
              bgcolor: "background.paper",
              color: "text.secondary",
              justifyContent: "flex-start",
              "&:hover": { borderColor: "toolshop.borderStrong" },
            }}
          >
            <SearchIcon sx={{ fontSize: 17 }} />
            <Typography sx={{ fontSize: "0.75rem", color: "text.secondary", flex: 1, textAlign: "left" }}>
              Procurar produtos, utilizadores…
            </Typography>
            <Box
              component="kbd"
              sx={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.625rem",
                px: 0.5,
                py: 0.125,
                border: 1,
                borderColor: "toolshop.border",
                borderBottomWidth: 2,
                borderRadius: "3px",
                bgcolor: "toolshop.subtle",
                color: "text.secondary",
              }}
            >
              ⌘ K
            </Box>
          </ButtonBase>

          <IconButton
            aria-label="Procurar no Toolshop"
            onClick={() => setPaletteOpen(true)}
            sx={{ display: { xs: "inline-flex", sm: "none" } }}
          >
            <SearchIcon sx={{ fontSize: 20 }} />
          </IconButton>

          <Box sx={{ flex: 1 }} />

          <ThemeToggle />
          <Box sx={{ width: "1px", height: 24, bgcolor: "toolshop.border", mx: 0.5, display: { xs: "none", sm: "block" } }} />
          <UserMenu user={user} />
        </Toolbar>
      </AppBar>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} user={user} />
    </>
  );
}

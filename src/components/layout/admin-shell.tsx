"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import Drawer from "@mui/material/Drawer";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import NextLink from "next/link";
import type { User } from "@/types/domain";
import { DesktopSidebar, SidebarContent } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

const SIDEBAR_STORAGE_KEY = "toolshop.sidebar-collapsed";
const SIDEBAR_CHANGE_EVENT = "toolshop:sidebar-collapsed-changed";

function subscribeToSidebarPreference(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SIDEBAR_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SIDEBAR_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, onStoreChange);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getServerSidebarSnapshot(): boolean {
  return false;
}

export function AdminShell({ user, children }: { user: User; children: ReactNode }) {
  const theme = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = useSyncExternalStore(
    subscribeToSidebarPreference,
    getSidebarSnapshot,
    getServerSidebarSnapshot,
  );
  const sidebarWidth = collapsed ? theme.app.sidebarCollapsedWidth : theme.app.sidebarWidth;

  const toggleCollapsed = () => {
    const next = !collapsed;
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage access failures.
    }
    window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "toolshop.canvas" }}>
      <DesktopSidebar user={user} collapsed={collapsed} />

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        variant="temporary"
        ModalProps={{ keepMounted: true }}
        slotProps={{ paper: { sx: { width: 280, border: 0 } } }}
        sx={{ display: { xs: "block", md: "none" } }}
      >
        <SidebarContent user={user} onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          ml: { md: `${sidebarWidth}px` },
          transition: (t) =>
            t.transitions.create("margin-left", { duration: t.transitions.duration.shorter }),
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <Topbar
          user={user}
          onOpenNav={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
        />

        <Box
          component="main"
          id="main-content"
          sx={{
            flex: 1,
            width: "100%",
            maxWidth: (theme) => theme.app.contentMaxWidth,
            mx: "auto",
            px: { xs: 2, sm: 2.5, lg: 3.5 },
            py: { xs: 3, md: 4.5 },
          }}
        >
          {children}
        </Box>

        <Box
          component="footer"
          sx={{
            px: { xs: 2, md: 3.5 },
            py: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
            borderTop: 1,
            borderColor: "toolshop.border",
            mt: 2,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Toolshop · Consola de operações · API Practice Software Testing v5
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Link
              component={NextLink}
              href="/catalogue"
              variant="caption"
              color="text.secondary"
              underline="hover"
            >
              Catálogo
            </Link>
            <Link
              href="https://api.practicesoftwaretesting.com/api/documentation"
              target="_blank"
              rel="noreferrer noopener"
              variant="caption"
              color="text.secondary"
              underline="hover"
            >
              Documentação da API
            </Link>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

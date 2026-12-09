"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LogoutIcon from "@mui/icons-material/Logout";
import type { User } from "@/types/domain";
import { fullName, isAdmin } from "@/types/domain";
import { BrandLockup, BrandMark } from "@/components/ui/brand";
import { visibleNav, workspaceNav, secondaryNav, isNavActive, type NavItem } from "./nav-config";
import { logoutAction } from "@/features/auth/actions";
import { AppStatusBadge } from "@/components/ui/app-status-badge";

function NavRow({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  const content = (
    <ButtonBase
      component={NextLink}
      href={item.href}
      aria-current={active ? "page" : undefined}
      sx={{
        width: "100%",
        justifyContent: collapsed ? "center" : "flex-start",
        gap: 1.25,
        minHeight: 38,
        px: collapsed ? 0 : 1.25,
        borderRadius: "3px",
        color: active ? "text.primary" : "text.secondary",
        bgcolor: active ? "toolshop.navActive" : "transparent",
        position: "relative",
        transition: "background-color 120ms ease, color 120ms ease",
        "&:hover": {
          bgcolor: active ? "toolshop.navActive" : "toolshop.subtle",
          color: "text.primary",
        },
        "&::before": active
          ? {
              content: '""',
              position: "absolute",
              left: 0,
              top: 7,
              bottom: 7,
              width: 2,
              bgcolor: "primary.main",
            }
          : undefined,
      }}
    >
      <Icon sx={{ fontSize: 18, flexShrink: 0, color: active ? "primary.main" : "inherit" }} />
      {!collapsed ? (
        <Typography
          component="span"
          sx={{ fontSize: "0.8125rem", fontWeight: active ? 600 : 500, letterSpacing: "-0.005em" }}
        >
          {item.label}
        </Typography>
      ) : null}
    </ButtonBase>
  );

  return collapsed ? (
    <Tooltip title={item.label} placement="right">
      <Box>{content}</Box>
    </Tooltip>
  ) : (
    content
  );
}

export function SidebarContent({
  user,
  collapsed = false,
  onNavigate,
}: {
  user: User;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const primary = visibleNav(workspaceNav, user);
  const secondary = visibleNav(secondaryNav, user);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "toolshop.rail",
        borderRight: 1,
        borderColor: "toolshop.border",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: collapsed ? 0 : 2,
          pt: 2.25,
          pb: 2.5,
          display: "flex",
          justifyContent: collapsed ? "center" : "flex-start",
        }}
      >
        <Box
          component={NextLink}
          href="/dashboard"
          aria-label="Toolshop — visão geral"
          onClick={onNavigate}
          sx={{ textDecoration: "none" }}
        >
          {collapsed ? <BrandMark size={28} /> : <BrandLockup />}
        </Box>
      </Box>

      <Box sx={{ px: collapsed ? 0 : 2, flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        {!collapsed ? (
          <Typography
            variant="overline"
            sx={{ display: "block", px: 1.25, mb: 0.75, color: "text.disabled", fontSize: "0.5625rem" }}
          >
            Operações
          </Typography>
        ) : null}
        <Box component="nav" aria-label="Operações" sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
          {primary.map((item) => (
            <Box key={item.href} onClick={onNavigate}>
              <NavRow item={item} active={isNavActive(pathname, item.href)} collapsed={collapsed} />
            </Box>
          ))}
        </Box>

        <Divider sx={{ my: 2, mx: collapsed ? 0.5 : 0 }} />

        {!collapsed ? (
          <Typography
            variant="overline"
            sx={{ display: "block", px: 1.25, mb: 0.75, color: "text.disabled", fontSize: "0.5625rem" }}
          >
            Montra
          </Typography>
        ) : null}
        <Box component="nav" aria-label="Montra" sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
          {secondary.map((item) => (
            <Box key={item.href} onClick={onNavigate}>
              <NavRow item={item} active={isNavActive(pathname, item.href)} collapsed={collapsed} />
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{ px: collapsed ? 0.5 : 2, pb: 1.5, pt: 1 }}>
        {!collapsed ? (
          <Box
            sx={{
              border: 1,
              borderColor: "toolshop.border",
              borderRadius: "4px",
              p: 1.25,
              mb: 1.5,
              bgcolor: "background.paper",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
              <Typography sx={{ fontSize: "0.6875rem", fontWeight: 600, color: "text.secondary" }}>
                API v5
              </Typography>
              <AppStatusBadge label="Ligada" tone="success" />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5, lineHeight: 1.45 }}>
              Os dados são lidos do serviço Practice Software Testing.
            </Typography>
            <Box
              component="a"
              href="https://api.practicesoftwaretesting.com/api/documentation"
              target="_blank"
              rel="noreferrer noopener"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                mt: 1,
                fontSize: "0.6875rem",
                fontWeight: 600,
                color: "primary.main",
                textDecoration: "none",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Documentação <OpenInNewIcon sx={{ fontSize: 12 }} />
            </Box>
          </Box>
        ) : null}

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: collapsed ? 0 : 0.5, py: 1 }}>
          {!collapsed ? (
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {fullName(user)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isAdmin(user) ? "Administrador" : "Cliente"}
              </Typography>
            </Box>
          ) : null}
          <Tooltip title="Terminar sessão" placement="right">
            <Box
              component="form"
              action={logoutAction}
              sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <ButtonBase
                type="submit"
                aria-label="Terminar sessão"
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "3px",
                  color: "text.secondary",
                  "&:hover": { bgcolor: "toolshop.subtle", color: "text.primary" },
                }}
              >
                <LogoutIcon sx={{ fontSize: 17 }} />
              </ButtonBase>
            </Box>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}

export function DesktopSidebar({ user, collapsed }: { user: User; collapsed: boolean }) {
  return (
    <Box
      component="aside"
      aria-label="Barra lateral"
      sx={{
        display: { xs: "none", md: "block" },
        position: "fixed",
        inset: "0 auto 0 0",
        width: collapsed ? (theme) => theme.app.sidebarCollapsedWidth : (theme) => theme.app.sidebarWidth,
        zIndex: (theme) => theme.zIndex.appBar - 1,
        transition: (theme) =>
          theme.transitions.create("width", { duration: theme.transitions.duration.shorter }),
      }}
    >
      <SidebarContent user={user} collapsed={collapsed} />
    </Box>
  );
}

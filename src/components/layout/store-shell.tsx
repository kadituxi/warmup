"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import type { User } from "@/types/domain";
import { isAdmin } from "@/types/domain";
import { BrandLockup } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";

export function StoreHeader({ user }: { user: User | null }) {
  const pathname = usePathname();
  const catalogueActive = pathname.startsWith("/catalogue");

  return (
    <AppBar
      position="sticky"
      sx={{
        bgcolor: (theme) =>
          theme.palette.mode === "light"
            ? "rgba(255,255,255,0.88)"
            : "rgba(22,26,32,0.88)",
        backdropFilter: "saturate(180%) blur(12px)",
        borderBottom: 1,
        borderColor: "toolshop.border",
      }}
    >
      <Toolbar
        sx={{
          maxWidth: 1200,
          width: "100%",
          mx: "auto",
          px: { xs: 1.5, md: 3 },
          gap: { xs: 1, md: 2 },
          minHeight: { xs: 60, md: 68 },
        }}
      >
        <Box
          component={NextLink}
          href="/catalogue"
          aria-label="Catálogo Toolshop"
          sx={{ textDecoration: "none", display: "flex", flexShrink: 0 }}
        >
          <Box sx={{ display: { xs: "none", sm: "flex" } }}>
            <BrandLockup subtitle="Catálogo de ferramentas" />
          </Box>
          <Box sx={{ display: { xs: "flex", sm: "none" } }}>
            <BrandLockup compact />
          </Box>
        </Box>

        <Box
          component="nav"
          aria-label="Catálogo"
          sx={{ display: "flex", alignItems: "center", gap: 0.5, ml: { xs: 0.5, sm: 2 } }}
        >
          <Button
            component={NextLink}
            href="/catalogue"
            startIcon={<StorefrontOutlinedIcon sx={{ fontSize: 17 }} />}
            sx={{
              color: catalogueActive ? "primary.main" : "text.secondary",
              bgcolor: catalogueActive ? "toolshop.accentSoft" : "transparent",
              fontWeight: catalogueActive ? 600 : 500,
              px: 1.25,
              minHeight: 32,
            }}
          >
            Catálogo
          </Button>
        </Box>

        <Box sx={{ flex: 1 }} />

        <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center", gap: 1.5 }}>
          {user && isAdmin(user) ? (
            <Link
              component={NextLink}
              href="/dashboard"
              variant="caption"
              color="text.secondary"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              Consola de operações
            </Link>
          ) : null}
          <ThemeToggle />
        </Box>

        {user ? (
          <UserMenu user={user} />
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
            <Button
              component={NextLink}
              href="/login"
              variant="text"
              size="small"
              sx={{ whiteSpace: "nowrap", px: { xs: 0.75, sm: 1.25 } }}
            >
              Iniciar sessão
            </Button>
            <Button
              component={NextLink}
              href="/register"
              variant="contained"
              size="small"
              sx={{ whiteSpace: "nowrap", px: { xs: 1.25, sm: 1.75 } }}
            >
              Criar conta
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

export function StoreFooter() {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: 1,
        borderColor: "toolshop.border",
        bgcolor: "toolshop.rail",
        mt: 8,
      }}
    >
      <Box
        sx={{
          maxWidth: 1200,
          mx: "auto",
          px: { xs: 2, md: 3 },
          py: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600 }}>Toolshop</Typography>
          <Typography variant="caption" color="text.secondary">
            Dados de produto do Practice Software Testing · API v5
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Link
            href="https://practicesoftwaretesting.com"
            target="_blank"
            rel="noreferrer noopener"
            variant="caption"
            color="text.secondary"
            underline="hover"
          >
            Sobre o projeto
          </Link>
          <Link
            component={NextLink}
            href="/dashboard"
            variant="caption"
            color="text.secondary"
            underline="hover"
          >
            Consola de operações
          </Link>
        </Box>
      </Box>
    </Box>
  );
}

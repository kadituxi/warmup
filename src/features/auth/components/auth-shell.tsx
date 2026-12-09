"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { BrandLockup } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

/**
 * Booking-style auth surface: one calm page, a single centred card and zero
 * dashboard chrome competing with the form.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const wide = pathname?.startsWith("/register") ?? false;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        bgcolor: "toolshop.canvas",
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: (theme) =>
            theme.palette.mode === "light"
              ? "radial-gradient(60% 52% at 50% -6%, rgba(24,119,242,0.13) 0%, rgba(240,243,248,0) 70%)"
              : "radial-gradient(60% 52% at 50% -6%, rgba(69,153,255,0.14) 0%, rgba(13,16,21,0) 70%)",
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          left: "50%",
          bottom: -220,
          width: 640,
          height: 640,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          pointerEvents: "none",
          background: (theme) =>
            theme.palette.mode === "light"
              ? "radial-gradient(circle, rgba(24,119,242,0.06) 0%, rgba(240,243,248,0) 68%)"
              : "radial-gradient(circle, rgba(69,153,255,0.07) 0%, rgba(13,16,21,0) 68%)",
        }}
      />

      <Box component="header" sx={{ position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            maxWidth: 1120,
            mx: "auto",
            px: { xs: 2.5, sm: 4 },
            py: { xs: 2, sm: 2.5 },
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box
            component={NextLink}
            href="/catalogue"
            aria-label="Toolshop — catálogo"
            sx={{ display: "flex", textDecoration: "none", minWidth: 0 }}
          >
            <BrandLockup />
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1.5 } }}>
            <Link
              component={NextLink}
              href="/catalogue"
              variant="body2"
              color="text.secondary"
              underline="hover"
              sx={{ display: { xs: "none", sm: "inline" }, fontWeight: 600 }}
            >
              Explorar catálogo
            </Link>
            <ThemeToggle />
          </Box>
        </Box>
      </Box>

      <Box
        component="main"
        id="main-content"
        className="toolshop-rise"
        sx={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 2, sm: 3 },
          py: { xs: 3, sm: 5 },
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: wide ? 560 : 440,
            p: { xs: 3, sm: 4.5 },
            border: 1,
            borderColor: "toolshop.border",
            borderRadius: "16px",
            bgcolor: "background.paper",
            boxShadow: (theme) =>
              theme.palette.mode === "light"
                ? "0 1px 2px rgba(15,35,66,0.05), 0 28px 70px -40px rgba(15,35,66,0.42)"
                : "0 1px 2px rgba(0,0,0,0.4), 0 28px 70px -40px rgba(0,0,0,0.7)",
          }}
        >
          {children}
        </Paper>
      </Box>

      <Box
        component="footer"
        sx={{
          position: "relative",
          zIndex: 1,
          px: { xs: 2.5, sm: 4 },
          py: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.25,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="caption" color="text.secondary">
          © 2026 Toolshop
        </Typography>
        <Typography variant="caption" color="text.disabled">
          ·
        </Typography>
        <Link
          href="https://practicesoftwaretesting.com"
          target="_blank"
          rel="noreferrer noopener"
          variant="caption"
          color="text.secondary"
          underline="hover"
        >
          API Practice Software Testing v5
        </Link>
      </Box>
    </Box>
  );
}

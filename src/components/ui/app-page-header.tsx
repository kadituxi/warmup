import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  breadcrumbs?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
};

export function AppPageHeader({
  title,
  description,
  eyebrow,
  breadcrumbs,
  actions,
  meta,
}: PageHeaderProps) {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: { xs: 2, md: 4 },
        flexDirection: { xs: "column", md: "row" },
        mb: 3,
      }}
    >
      <Box sx={{ minWidth: 0, maxWidth: 760 }}>
        {breadcrumbs ? <Box sx={{ mb: 1.5 }}>{breadcrumbs}</Box> : null}
        {eyebrow ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 1.25 }}>
            <Box aria-hidden sx={{ width: 24, height: "1px", bgcolor: "primary.main" }} />
            <Typography variant="overline" color="primary.main">
              {eyebrow}
            </Typography>
          </Box>
        ) : null}
        <Typography variant="h1" component="h1" id="page-title" sx={{ color: "text.primary" }}>
          {title}
        </Typography>
        {description ? (
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mt: 1, maxWidth: 680, fontSize: "0.875rem" }}
          >
            {description}
          </Typography>
        ) : null}
        {meta ? <Box sx={{ mt: 1.5 }}>{meta}</Box> : null}
      </Box>
      {actions ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
            width: { xs: "100%", md: "auto" },
            justifyContent: { xs: "flex-start", md: "flex-end" },
            flexShrink: 0,
          }}
        >
          {actions}
        </Box>
      ) : null}
    </Box>
  );
}

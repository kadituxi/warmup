"use client";

import NextLink from "next/link";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

export type Crumb = {
  label: string;
  href?: string;
};

export function AppBreadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumbs
      aria-label="Breadcrumb"
      separator={<NavigateNextIcon sx={{ fontSize: 14 }} />}
      sx={{ "& .MuiBreadcrumbs-ol": { flexWrap: "nowrap" } }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        if (isLast || !item.href) {
          return (
            <Typography
              key={`${item.label}-${index}`}
              component="span"
              variant="caption"
              color={isLast ? "text.primary" : "text.secondary"}
              sx={{ fontWeight: isLast ? 500 : 400, whiteSpace: "nowrap" }}
              aria-current={isLast ? "page" : undefined}
            >
              {item.label}
            </Typography>
          );
        }
        return (
          <Link
            key={`${item.label}-${index}`}
            component={NextLink}
            href={item.href}
            variant="caption"
            color="text.secondary"
            underline="hover"
            sx={{ whiteSpace: "nowrap" }}
          >
            {item.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
}

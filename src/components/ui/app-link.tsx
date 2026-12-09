"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { BoxProps } from "@mui/material/Box";
import type { ButtonProps } from "@mui/material/Button";

/**
 * Link wrappers kept as Client Components so Server Components can link
 * without passing a function component across the server/client boundary.
 */
export function AppLinkButton({ href, ...props }: ButtonProps & { href: string }) {
  return <Button component={NextLink} href={href} {...props} />;
}

export function AppLinkBox({ href, ...props }: BoxProps & { href: string }) {
  return <Box component={NextLink} href={href} {...props} />;
}

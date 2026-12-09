"use client";

import NextLink from "next/link";
import Image from "next/image";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ButtonBase from "@mui/material/ButtonBase";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { productImageUrl } from "@/lib/product-image";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types/domain";

export function ProductCard({
  product,
  href,
  priority = false,
}: {
  product: Product;
  href: string;
  priority?: boolean;
}) {
  const image = productImageUrl(product.product_image?.file_name);

  return (
    <Box
      component="article"
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: 1,
        borderColor: "toolshop.border",
        borderRadius: "4px",
        bgcolor: "background.paper",
        overflow: "hidden",
        transition: "border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
        "&:hover": {
          borderColor: "toolshop.borderStrong",
          boxShadow: 4,
          transform: "translateY(-2px)",
        },
        "&:focus-within": { borderColor: "primary.main" },
      }}
    >
      <ButtonBase
        component={NextLink}
        href={href}
        sx={{
          display: "block",
          width: "100%",
          textAlign: "left",
          bgcolor: "toolshop.subtle",
          position: "relative",
          aspectRatio: "5 / 4",
          overflow: "hidden",
          borderBottom: 1,
          borderColor: "toolshop.border",
          "& img": { transition: "transform 380ms cubic-bezier(.22,.61,.36,1)" },
          "&:hover img": { transform: "scale(1.035)" },
        }}
        aria-label={`${product.name} — ${formatCurrency(product.price)}`}
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw"
            style={{ objectFit: "contain", padding: 22 }}
          />
        ) : (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              color: "text.disabled",
              fontSize: "0.75rem",
            }}
          >
            Sem imagem disponível
          </Box>
        )}
        <Box sx={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 0.75 }}>
          {product.is_rental ? <AppStatusBadge label="Aluguer" tone="info" dot={false} /> : null}
          {product.is_location_offer ? (
            <AppStatusBadge label="Ao domicílio" tone="neutral" dot={false} />
          ) : null}
        </Box>
      </ButtonBase>

      <Box sx={{ p: 2.25, display: "flex", flexDirection: "column", flex: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}>
          {product.brand ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                textTransform: "uppercase",
                letterSpacing: "0.13em",
                fontWeight: 600,
                fontSize: "0.5625rem",
              }}
            >
              {product.brand.name}
            </Typography>
          ) : null}
          {product.category ? (
            <>
              <Box aria-hidden sx={{ width: 2, height: 2, borderRadius: "50%", bgcolor: "text.disabled" }} />
              <Typography variant="caption" color="text.secondary" noWrap>
                {product.category.name}
              </Typography>
            </>
          ) : null}
        </Box>

        <ButtonBase
          component={NextLink}
          href={href}
          sx={{
            display: "block",
            width: "100%",
            textAlign: "left",
            borderRadius: "3px",
            color: "text.primary",
            "&:hover": { color: "primary.main" },
          }}
        >
          <Typography
            component="h3"
            sx={{
              fontSize: "0.9375rem",
              fontWeight: 600,
              lineHeight: 1.35,
              letterSpacing: "-0.01em",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "2.6em",
            }}
          >
            {product.name}
          </Typography>
        </ButtonBase>

        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            mt: "auto",
            pt: 1.75,
          }}
        >
          <Typography
            sx={{
              fontSize: "1.0625rem",
              fontWeight: 600,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.02em",
            }}
          >
            {formatCurrency(product.price)}
            {product.is_rental ? (
              <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                / dia
              </Typography>
            ) : null}
          </Typography>
          <ArrowOutwardIcon
            sx={{ fontSize: 17, color: "text.disabled", transition: "color 140ms ease" }}
            className="product-arrow"
          />
        </Box>
      </Box>
    </Box>
  );
}

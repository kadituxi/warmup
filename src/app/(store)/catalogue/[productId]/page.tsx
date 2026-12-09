import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppLinkButton } from "@/components/ui/app-link";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { ProductCard } from "@/features/catalogue/components/product-card";
import { productsService } from "@/features/products/services/products.service";
import { getSessionUser } from "@/lib/auth/session";
import { formatCurrency } from "@/lib/format";
import { productImageUrl } from "@/lib/product-image";
import { ApiError } from "@/lib/api/errors";
import { isAdmin, type Product, type ProductSpec } from "@/types/domain";

type PageProps = { params: Promise<{ productId: string }> };

async function loadProduct(productId: string): Promise<Product> {
  try {
    return await productsService.get(productId);
  } catch (error) {
    if (error instanceof ApiError && error.isNotFound) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { productId } = await params;
  try {
    const product = await productsService.get(productId);
    return {
      title: product.name,
      description:
        product.description?.slice(0, 160) ??
        `${product.name} — ${formatCurrency(product.price)} no catálogo Toolshop.`,
    };
  } catch {
    return { title: "Produto" };
  }
}

export default async function CatalogueProductPage({ params }: PageProps) {
  const { productId } = await params;
  const product = await loadProduct(productId);

  const [specs, related, user] = await Promise.all([
    productsService.specs(productId).catch(() => [] as ProductSpec[]),
    productsService.related(productId).catch(() => [] as Product[]),
    getSessionUser().catch(() => null),
  ]);

  const image = productImageUrl(product.product_image?.file_name);
  const admin = isAdmin(user);

  return (
    <Box
      className="toolshop-rise"
      sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 4 }, py: { xs: 3, md: 6 } }}
    >
      <Box sx={{ mb: 4 }}>
        <AppBreadcrumbs
          items={[
            { label: "Catálogo", href: "/catalogue" },
            ...(product.category ? [{ label: product.category.name }] : []),
            { label: product.name },
          ]}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.08fr) minmax(0, 1fr)" },
          gap: { xs: 3.5, md: 6 },
          alignItems: "start",
        }}
      >
        <Box>
          <Paper
            variant="outlined"
            sx={{
              borderColor: "toolshop.border",
              bgcolor: "toolshop.subtle",
              position: "relative",
              aspectRatio: "1 / 1",
              overflow: "hidden",
              borderRadius: "4px",
            }}
          >
            {image ? (
              <Image
                src={image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 620px"
                style={{ objectFit: "contain", padding: 40 }}
              />
            ) : (
              <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  Sem imagem disponível
                </Typography>
              </Box>
            )}
            <Box
              aria-hidden
              sx={{
                position: "absolute",
                inset: 14,
                border: "1px solid",
                borderColor: "rgba(15,35,66,.08)",
                pointerEvents: "none",
              }}
            />
          </Paper>
          {product.product_image?.source_name ? (
            <Typography variant="caption" color="text.disabled" sx={{ display: "block", mt: 1.25 }}>
              Imagem:{" "}
              {product.product_image.source_url ? (
                <Link
                  href={product.product_image.source_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  color="text.secondary"
                >
                  {product.product_image.source_name}
                </Link>
              ) : (
                product.product_image.source_name
              )}
            </Typography>
          ) : null}
        </Box>

        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 2, flexWrap: "wrap" }}>
            {product.brand ? <AppStatusBadge label={product.brand.name} tone="neutral" dot={false} /> : null}
            {product.category ? (
              <AppStatusBadge label={product.category.name} tone="neutral" dot={false} />
            ) : null}
            {product.is_rental ? <AppStatusBadge label="Aluguer" tone="info" /> : null}
            {product.is_location_offer ? (
              <AppStatusBadge label="Serviço ao domicílio" tone="accent" />
            ) : null}
          </Box>

          <Typography variant="h1" component="h1" sx={{ fontSize: { xs: "1.875rem", md: "2.5rem" } }}>
            {product.name}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mt: 2.5 }}>
            <Typography
              sx={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: { xs: "1.875rem", md: "2.125rem" },
                fontWeight: 500,
                letterSpacing: "-0.03em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatCurrency(product.price)}
            </Typography>
            {product.is_rental ? (
              <Typography variant="body2" color="text.secondary">
                por dia
              </Typography>
            ) : null}
          </Box>

          {product.description ? (
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mt: 2.5, lineHeight: 1.75, maxWidth: 560 }}
            >
              {product.description}
            </Typography>
          ) : null}

          <Box sx={{ display: "flex", gap: 1.25, mt: 3.5, flexWrap: "wrap" }}>
            <AppLinkButton
              href="/catalogue"
              variant="outlined"
              startIcon={<ArrowBackIcon sx={{ fontSize: 17 }} />}
            >
              Voltar ao catálogo
            </AppLinkButton>
            {admin ? (
              <AppLinkButton
                href={`/products/${product.id}`}
                variant="contained"
                endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
              >
                Abrir na consola
              </AppLinkButton>
            ) : null}
          </Box>

          <Divider sx={{ my: 4 }} />

          <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 2, mb: 1.5 }}>
            <Typography variant="h3" component="h2">
              Especificações
            </Typography>
            {specs.length > 0 ? (
              <Typography variant="caption" color="text.disabled">
                {specs.length} {specs.length === 1 ? "atributo" : "atributos"}
              </Typography>
            ) : null}
          </Box>

          {specs.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Este produto ainda não tem especificações publicadas.
            </Typography>
          ) : (
            <Box component="dl" sx={{ m: 0 }}>
              {specs.map((spec, index) => (
                <Box
                  key={spec.id}
                  sx={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 2,
                    py: 1.15,
                    borderBottom: 1,
                    borderColor: "divider",
                    ...(index === 0 ? { borderTop: 1 } : {}),
                  }}
                >
                  <Typography component="dt" variant="body2" color="text.secondary">
                    {spec.spec_name}
                  </Typography>
                  <Typography
                    component="dd"
                    sx={{
                      m: 0,
                      fontSize: "0.8125rem",
                      fontWeight: 500,
                      fontVariantNumeric: "tabular-nums",
                      textAlign: "right",
                    }}
                  >
                    {spec.spec_value}
                    {spec.spec_unit ? ` ${spec.spec_unit}` : ""}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}

          <Box sx={{ mt: 3.5, display: "flex", gap: 3, flexWrap: "wrap" }}>
            <Box>
              <Typography variant="caption" color="text.disabled" sx={{ display: "block" }}>
                ID do produto
              </Typography>
              <Typography
                component="code"
                sx={{ fontFamily: "var(--font-mono), monospace", fontSize: "0.6875rem", color: "text.secondary" }}
              >
                {product.id}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {related.length > 0 ? (
        <Box sx={{ mt: { xs: 7, md: 9 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 2,
              mb: 2.5,
              pb: 1.5,
              borderBottom: 1,
              borderColor: "toolshop.border",
            }}
          >
            <Typography variant="h2" component="h2">
              Produtos relacionados
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Selecionados pela API
            </Typography>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(3, minmax(0, 1fr))",
              },
              gap: { xs: 2.5, md: 3 },
            }}
          >
            {related.slice(0, 3).map((item) => (
              <ProductCard key={item.id} product={item} href={`/catalogue/${item.id}`} />
            ))}
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}

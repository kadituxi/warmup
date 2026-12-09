import type { Metadata } from "next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppLinkBox, AppLinkButton } from "@/components/ui/app-link";
import { AppErrorState } from "@/components/ui/app-error-state";
import { AppPageHeader } from "@/components/ui/app-page-header";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { Metric, MetricStrip } from "@/components/ui/metric";
import { ProductCard } from "@/features/catalogue/components/product-card";
import { countCategories } from "@/features/products/lib/categories";
import { productsService } from "@/features/products/services/products.service";
import { usersService } from "@/features/users/services/users.service";
import { requireUser } from "@/lib/auth/guards";
import { readSession } from "@/lib/auth/session";
import { errorMessage } from "@/lib/api/errors";
import { formatCurrency, formatDateTime, formatNumber, pluralise } from "@/lib/format";
import { isAdmin, type Brand, type Category, type Product } from "@/types/domain";

export const metadata: Metadata = {
  title: "Visão geral do catálogo",
  description: "Saúde do catálogo em tempo real, distribuição por marca e dados de referência.",
};

type DashboardData = {
  sample: Product[];
  productTotal: number;
  pages: number;
  complete: boolean;
  brands: Brand[];
  categories: Category[];
  brandCounts: { brand: Brand; count: number }[];
  teamTotal: number | null;
};

async function loadDashboard(admin: boolean): Promise<DashboardData | { error: string }> {
  try {
    const [catalogue, brands, categories] = await Promise.all([
      productsService.allWithMeta(4),
      productsService.brands(),
      productsService.categories(),
    ]);

    const brandCounts = await Promise.all(
      brands.map(async (brand) => {
        try {
          const page = await productsService.list({ by_brand: brand.id, page: 1 });
          return { brand, count: page.total };
        } catch {
          return { brand, count: 0 };
        }
      }),
    );

    let teamTotal: number | null = null;
    if (admin) {
      const session = await readSession();
      if (session) {
        const page = await usersService.list(session.token, 1);
        teamTotal = page.total;
      }
    }

    const first = await productsService.list({ page: 1 });

    return {
      sample: catalogue.data,
      productTotal: catalogue.total,
      pages: first.last_page,
      complete: catalogue.complete,
      brands,
      categories,
      brandCounts,
      teamTotal,
    };
  } catch (error) {
    return { error: errorMessage(error) };
  }
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const admin = isAdmin(user);
  const { notice } = await searchParams;
  const data = await loadDashboard(admin);

  if ("error" in data) {
    return (
      <Box>
        <AppPageHeader
          title="Visão geral do catálogo"
          description="Indicadores operacionais em tempo real da API Practice Software Testing."
        />
        <Paper variant="outlined" sx={{ borderColor: "toolshop.border" }}>
          <AppErrorState
            title="Não foi possível carregar o painel"
            message={data.error}
            action={
              <AppLinkButton href="/dashboard" variant="contained">
                Recarregar painel
              </AppLinkButton>
            }
          />
        </Paper>
      </Box>
    );
  }

  const { sample, productTotal, pages, complete, brands, categories, brandCounts, teamTotal } = data;
  const rentalCount = sample.filter((product) => product.is_rental).length;
  const saleCount = sample.length - rentalCount;
  const rentalShare = sample.length > 0 ? Math.round((rentalCount / sample.length) * 100) : 0;
  const averagePrice =
    sample.length > 0 ? sample.reduce((sum, product) => sum + product.price, 0) / sample.length : 0;
  const spotlight = [...sample].sort((a, b) => b.price - a.price).slice(0, 3);
  const categoryTotal = countCategories(categories);
  const maxBrandCount = Math.max(1, ...brandCounts.map((entry) => entry.count));

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs items={[{ label: "Operações" }, { label: "Visão geral" }]} />
      <Box sx={{ mt: 1.5 }}>
        <AppPageHeader
          eyebrow="Operações"
          title="Visão geral do catálogo"
          description={
            <>
              Sessão iniciada como {user.first_name} {user.last_name}. Cada valor abaixo é
              lido da API Practice Software Testing em tempo real — nada é semeado nem
              simulado.
            </>
          }
          actions={
            <>
              <AppLinkButton
                href="/catalogue"
                variant="outlined"
                startIcon={<StorefrontOutlinedIcon sx={{ fontSize: 17 }} />}
              >
                Ver catálogo
              </AppLinkButton>
              {admin ? (
                <AppLinkButton
                  href="/products/new"
                  variant="contained"
                  startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                >
                  Novo produto
                </AppLinkButton>
              ) : null}
            </>
          }
          meta={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
              <AppStatusBadge label="API v5 ligada" tone="success" />
              <Typography variant="caption" color="text.secondary">
                Dados obtidos a {formatDateTime(new Date().toISOString())}
              </Typography>
            </Box>
          }
        />
      </Box>

      {notice === "forbidden" ? (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Essa área exige acesso de administrador. A sessão atual pertence a uma conta de
          cliente.
        </Alert>
      ) : null}

      <MetricStrip>
        <Metric
          index="01"
          label="Produtos indexados"
          value={formatNumber(productTotal)}
          detail={`${pluralise(pages, "página da API", "páginas da API")} a 9 produtos cada`}
          emphasis
        />
        <Metric
          index="02"
          label="Marcas"
          value={formatNumber(brands.length)}
          detail="Dados de referência de /brands"
        />
        <Metric
          index="03"
          label="Categorias"
          value={formatNumber(categoryTotal)}
          detail={`${formatNumber(categories.length)} grupos de topo`}
        />
        <Metric
          index="04"
          label="Contas da equipa"
          value={teamTotal === null ? "—" : formatNumber(teamTotal)}
          detail={admin ? "Endpoint /users restrito a administradores" : "Requer acesso de administrador"}
        />
      </MetricStrip>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
          gap: { xs: 3, md: 3.5 },
          mt: { xs: 3.5, md: 4.5 },
        }}
      >
        <Paper variant="outlined" sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3.5 } }}>
          <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
            <Box>
              <Typography variant="h2" component="h2" sx={{ fontSize: "1.5rem" }}>
                Distribuição por marca
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                Totais de produtos por marca, contados pela API com filtros{" "}
                <Box component="code" sx={{ fontFamily: "var(--font-mono), monospace", fontSize: "0.75rem" }}>
                  by_brand
                </Box>
                .
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mt: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            {brandCounts.map(({ brand, count }) => (
              <Box key={brand.id}>
                <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", mb: 0.85 }}>
                  <Typography sx={{ fontSize: "0.8125rem", fontWeight: 500 }}>{brand.name}</Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {formatNumber(count)}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    height: 5,
                    bgcolor: "toolshop.subtle",
                    overflow: "hidden",
                  }}
                  role="img"
                  aria-label={`${brand.name}: ${count} produtos`}
                >
                  <Box
                    sx={{
                      width: `${Math.max(2, (count / maxBrandCount) * 100)}%`,
                      height: "100%",
                      bgcolor: "primary.main",
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2.5 }}>
            <Box>
              <Typography variant="overline" color="text.secondary" sx={{ display: "block", fontSize: "0.5625rem" }}>
                Produtos amostrados
              </Typography>
              <Typography sx={{ fontSize: "1.375rem", fontWeight: 500, fontVariantNumeric: "tabular-nums", mt: 0.5 }}>
                {sample.length}
                <Typography component="span" variant="caption" color="text.secondary">
                  {" "}de {formatNumber(productTotal)}
                </Typography>
              </Typography>
            </Box>
            <Box>
              <Typography variant="overline" color="text.secondary" sx={{ display: "block", fontSize: "0.5625rem" }}>
                Proporção de aluguer
              </Typography>
              <Typography sx={{ fontSize: "1.375rem", fontWeight: 500, fontVariantNumeric: "tabular-nums", mt: 0.5 }}>
                {rentalShare}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {rentalCount} aluguer · {saleCount} compra
              </Typography>
            </Box>
            <Box>
              <Typography variant="overline" color="text.secondary" sx={{ display: "block", fontSize: "0.5625rem" }}>
                Preço médio
              </Typography>
              <Typography sx={{ fontSize: "1.375rem", fontWeight: 500, fontVariantNumeric: "tabular-nums", mt: 0.5 }}>
                {formatCurrency(averagePrice)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                na amostra
              </Typography>
            </Box>
          </Box>
          {!complete ? (
            <Typography variant="caption" color="text.disabled" sx={{ display: "block", mt: 2 }}>
              Os agregados cobrem apenas os primeiros {sample.length} produtos; a API fixa a
              página em 9.
            </Typography>
          ) : null}
        </Paper>

        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, md: 3.5 } }}>
          <Paper variant="outlined" sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3} }}>
            <Typography variant="h2" component="h2" sx={{ fontSize: "1.25rem" }}>
              Contrato da API
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              Restrições que moldam esta interface, verificadas no serviço em tempo real.
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: 2.5 }}>
              {[
                ["Página de produtos", "9 (fixo)"],
                ["Página de utilizadores", "15 (fixo)"],
                ["Campos de pesquisa", "q + página"],
                ["Duração do token", "300 segundos"],
                ["Autenticação", "cookie httpOnly"],
              ].map(([label, value], index) => (
                <Box
                  key={label}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    py: 1.15,
                    borderTop: index === 0 ? 1 : 0,
                    borderBottom: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography component="dt" variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                  <Typography
                    component="dd"
                    sx={{ m: 0, fontSize: "0.75rem", fontWeight: 600, fontFamily: "var(--font-mono), monospace" }}
                  >
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Link
              href="https://api.practicesoftwaretesting.com/api/documentation"
              target="_blank"
              rel="noreferrer noopener"
              variant="caption"
              sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, mt: 2.5, fontWeight: 600 }}
            >
              Abrir documentação da API <OpenInNewIcon sx={{ fontSize: 12 }} />
            </Link>
          </Paper>

          <Paper variant="outlined" sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3} }}>
            <Typography variant="h2" component="h2" sx={{ fontSize: "1.25rem" }}>
              Atalhos
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", mt: 1.5 }}>
              {[
                { label: "Catálogo de produtos", href: "/products", detail: "Gerir, editar e publicar" },
                ...(admin
                  ? [{ label: "Contas de utilizador", href: "/users", detail: "Acesso e estado" }]
                  : []),
                { label: "O seu perfil", href: "/profile", detail: "Dados e segurança" },
              ].map((item, index) => (
                <AppLinkBox
                  key={item.href}
                  href={item.href}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    py: 1.4,
                    borderTop: index === 0 ? 1 : 0,
                    borderBottom: 1,
                    borderColor: "divider",
                    textDecoration: "none",
                    color: "inherit",
                    "&:hover": { color: "primary.main" },
                    "&:hover .jump-arrow": { transform: "translateX(3px)", color: "primary.main" },
                  }}
                >
                  <Box>
                    <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>{item.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.detail}
                    </Typography>
                  </Box>
                  <ArrowForwardIcon
                    className="jump-arrow"
                    sx={{ fontSize: 16, color: "text.disabled", transition: "transform 140ms ease, color 140ms ease" }}
                  />
                </AppLinkBox>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>

      {spotlight.length > 0 ? (
        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 2,
              mb: 2.5,
              pb: 1.5,
              borderBottom: 1,
              borderColor: "toolshop.border",
              flexWrap: "wrap",
            }}
          >
            <Box>
              <Typography variant="h2" component="h2">
                Produtos de maior valor
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Os três preços mais altos da amostra, diretamente da API.
              </Typography>
            </Box>
            <AppLinkButton href="/products" size="small" endIcon={<ArrowForwardIcon />}>
              Gerir produtos
            </AppLinkButton>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
              gap: { xs: 2.5, md: 3 },
            }}
          >
            {spotlight.map((product) => (
              <ProductCard key={product.id} product={product} href={`/products/${product.id}`} />
            ))}
          </Box>
        </Box>
      ) : null}

      {!admin ? (
        <Alert severity="info" sx={{ mt: 4 }} icon={false}>
          A gestão de utilizadores está reservada a contas de administrador. A API pública
          devolve <code>403</code> para contas de cliente em <code>/users</code>.
        </Alert>
      ) : null}
    </Box>
  );
}

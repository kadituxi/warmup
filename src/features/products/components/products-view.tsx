"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import Image from "next/image";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppButton } from "@/components/ui/app-button";
import { AppEmptyState } from "@/components/ui/app-empty-state";
import { AppErrorState } from "@/components/ui/app-error-state";
import { AppLoadingState } from "@/components/ui/app-loading-state";
import { AppPageHeader } from "@/components/ui/app-page-header";
import { AppSearchField } from "@/components/ui/app-search-field";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import {
  useProductSearch,
  useProducts,
  type ProductQueryParams,
} from "@/features/products/hooks/use-products";
import type { FlatCategory } from "@/features/products/lib/categories";
import { formatCurrency, formatNumber } from "@/lib/format";
import { productImageUrl } from "@/lib/product-image";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Brand, PaginatedProducts, Product } from "@/types/domain";

const SORT_OPTIONS = [
  { value: "", label: "Ordem do catálogo" },
  { value: "name,asc", label: "Nome — A a Z" },
  { value: "name,desc", label: "Nome — Z a A" },
  { value: "price,asc", label: "Preço — crescente" },
  { value: "price,desc", label: "Preço — decrescente" },
];

function ProductThumb({ product }: { product: Product }) {
  const image = productImageUrl(product.product_image?.file_name);
  return (
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: "3px",
        border: 1,
        borderColor: "toolshop.border",
        bgcolor: "toolshop.subtle",
        position: "relative",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      {image ? (
        <Image src={image} alt="" fill sizes="40px" style={{ objectFit: "contain", padding: 4 }} />
      ) : (
        <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
          <Inventory2OutlinedIcon sx={{ fontSize: 16, color: "text.disabled" }} />
        </Box>
      )}
    </Box>
  );
}

export function ProductsView({
  admin,
  initial,
  brands,
  categories,
}: {
  admin: boolean;
  initial?: PaginatedProducts;
  brands: Brand[];
  categories: FlatCategory[];
}) {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim(), 350);
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [rental, setRental] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);

  const searching = debounced.length > 0;

  const params = useMemo<ProductQueryParams>(
    () => ({
      page,
      by_brand: brand || undefined,
      by_category: category || undefined,
      is_rental: rental || undefined,
      sort: sort || undefined,
    }),
    [page, brand, category, rental, sort],
  );

  const defaultFilters = !brand && !category && !rental && !sort;
  const listQuery = useProducts(params, defaultFilters ? initial : undefined, !searching);
  const searchQuery = useProductSearch(debounced, page, searching);
  const query = searching ? searchQuery : listQuery;

  const products = query.data?.data ?? [];
  const total = query.data?.total ?? 0;
  const lastPage = query.data?.last_page ?? 1;

  const reset = () => {
    setSearch("");
    setBrand("");
    setCategory("");
    setRental("");
    setSort("");
    setPage(1);
  };

  const hasFilters = Boolean(search || brand || category || rental || sort);

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs items={[{ label: "Operações" }, { label: "Produtos" }]} />
      <Box sx={{ mt: 1.5 }}>
        <AppPageHeader
          eyebrow="Catálogo"
          title="Produtos"
          description="Todo o catálogo num só lugar. Filtre, ordene e abra qualquer ficha para editar detalhes e especificações."
          actions={
            admin ? (
              <Button
                component={NextLink}
                href="/products/new"
                variant="contained"
                startIcon={<AddIcon sx={{ fontSize: 17 }} />}
              >
                Novo produto
              </Button>
            ) : null
          }
          meta={
            <Typography variant="caption" color="text.secondary">
              {total > 0 ? `${formatNumber(total)} produtos no catálogo` : "Catálogo ao vivo"}
            </Typography>
          }
        />
      </Box>

      <Paper
        variant="outlined"
        sx={{ borderColor: "toolshop.border", p: 2, mb: 3, borderRadius: "4px" }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(220px, 1.4fr) repeat(4, minmax(0, 1fr))" },
            gap: 1.5,
            alignItems: "center",
          }}
        >
          <AppSearchField
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Procurar produtos…"
            label="Procurar produtos"
            width="100%"
          />
          <TextField
            select
            size="small"
            label="Marca"
            value={brand}
            onChange={(event) => {
              setBrand(event.target.value);
              setPage(1);
            }}
            disabled={searching}
          >
            <MenuItem value="">Todas</MenuItem>
            {brands.map((entry) => (
              <MenuItem key={entry.id} value={entry.id}>
                {entry.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Categoria"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            disabled={searching}
          >
            <MenuItem value="">Todas</MenuItem>
            {categories.map((entry) => (
              <MenuItem key={entry.id} value={entry.id}>
                {`${"\u00A0\u00A0".repeat(entry.depth)}${entry.name}`}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Oferta"
            value={rental}
            onChange={(event) => {
              setRental(event.target.value);
              setPage(1);
            }}
            disabled={searching}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="false">Compra</MenuItem>
            <MenuItem value="true">Aluguer</MenuItem>
          </TextField>
          <TextField
            select
            size="small"
            label="Ordenar"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            disabled={searching}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value || "default"} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>
        {hasFilters ? (
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
            <Button size="small" variant="text" onClick={reset}>
              Limpar filtros
            </Button>
          </Box>
        ) : null}
      </Paper>

      <Paper variant="outlined" sx={{ borderColor: "toolshop.border", overflow: "hidden", borderRadius: "4px" }}>
        {query.isError ? (
          <AppErrorState
            message="Não foi possível carregar os produtos. O serviço pode estar temporariamente indisponível."
            onRetry={() => void query.refetch()}
          />
        ) : query.isLoading && products.length === 0 ? (
          <Box sx={{ p: 2 }}>
            <AppLoadingState rows={6} label="A carregar produtos" />
          </Box>
        ) : products.length === 0 ? (
          <AppEmptyState
            icon={<Inventory2OutlinedIcon />}
            title="Nenhum produto encontrado"
            description="Ajuste a pesquisa ou limpe os filtros para voltar ao catálogo completo."
            action={
              <AppButton variant="outlined" onClick={reset}>
                Limpar filtros
              </AppButton>
            }
          />
        ) : (
          <>
            <TableContainer className="toolshop-scroll-x">
              <Table size="small" aria-label="Lista de produtos">
                <TableHead>
                  <TableRow>
                    <TableCell>Produto</TableCell>
                    <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Categoria</TableCell>
                    <TableCell>Oferta</TableCell>
                    <TableCell align="right">Preço</TableCell>
                    <TableCell align="right" sx={{ width: 96 }}>
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                          <ProductThumb product={product} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              component={NextLink}
                              href={`/products/${product.id}`}
                              sx={{
                                display: "block",
                                fontSize: "0.8125rem",
                                fontWeight: 600,
                                color: "text.primary",
                                textDecoration: "none",
                                maxWidth: { xs: 180, sm: 320 },
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                "&:hover": { color: "primary.main" },
                              }}
                            >
                              {product.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {product.brand?.name ?? "Sem marca"}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {product.category?.name ?? "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <AppStatusBadge
                          label={product.is_rental ? "Aluguer" : "Compra"}
                          tone={product.is_rental ? "info" : "neutral"}
                          dot={false}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          sx={{ fontSize: "0.8125rem", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatCurrency(product.price)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.25 }}>
                          {admin ? (
                            <Tooltip title="Editar produto">
                              <IconButton
                                component={NextLink}
                                href={`/products/${product.id}`}
                                size="small"
                                aria-label={`Editar ${product.name}`}
                              >
                                <EditOutlinedIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          ) : null}
                          <Tooltip title="Ver ficha">
                            <IconButton
                              component={NextLink}
                              href={`/products/${product.id}`}
                              size="small"
                              aria-label={`Ver ficha de ${product.name}`}
                            >
                              <ArrowForwardIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                px: 2.25,
                py: 1.25,
                borderTop: 1,
                borderColor: "toolshop.border",
                flexWrap: "wrap",
              }}
            >
              <Typography variant="caption" color="text.secondary">
                {formatNumber(total)} {total === 1 ? "produto" : "produtos"} · página{" "}
                {formatNumber(page)} de {formatNumber(lastPage)}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <IconButton
                  size="small"
                  aria-label="Página anterior"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  <ChevronLeftIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="Página seguinte"
                  disabled={page >= lastPage}
                  onClick={() => setPage((value) => Math.min(lastPage, value + 1))}
                >
                  <ChevronRightIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>
          </>
        )}
      </Paper>
    </Box>
  );
}

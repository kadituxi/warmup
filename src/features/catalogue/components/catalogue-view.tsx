"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Collapse from "@mui/material/Collapse";
import Divider from "@mui/material/Divider";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import { AppButton } from "@/components/ui/app-button";
import { AppEmptyState } from "@/components/ui/app-empty-state";
import { AppErrorState } from "@/components/ui/app-error-state";
import { AppLoadingState } from "@/components/ui/app-loading-state";
import { ProductCard } from "@/features/catalogue/components/product-card";
import {
  emptyCatalogueFilters,
  isDefaultFilters,
  useCatalogue,
  type CatalogueFilters,
} from "@/features/catalogue/hooks/use-catalogue";
import { useReferenceData } from "@/features/products/hooks/use-products";
import { flattenCategories } from "@/features/products/lib/categories";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatNumber, pluralise } from "@/lib/format";
import type { Brand, Category, PaginatedProducts } from "@/types/domain";

const SORT_OPTIONS = [
  { value: "", label: "Ordem do catálogo" },
  { value: "name,asc", label: "Nome — A a Z" },
  { value: "name,desc", label: "Nome — Z a A" },
  { value: "price,asc", label: "Preço — crescente" },
  { value: "price,desc", label: "Preço — decrescente" },
];

export function CatalogueView({
  initialData,
  brands: initialBrands,
  categories: initialCategories,
}: {
  initialData?: PaginatedProducts;
  brands?: Brand[];
  categories?: Category[];
}) {
  const [filters, setFilters] = useState<CatalogueFilters>(emptyCatalogueFilters);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 350);
  const [showFilters, setShowFilters] = useState(true);

  const reference = useReferenceData();
  const referenceBrands = reference.data?.brands ?? initialBrands ?? [];
  const referenceCategories = useMemo(
    () => reference.data?.categories ?? initialCategories ?? [],
    [reference.data, initialCategories],
  );
  const categories = useMemo(
    () => flattenCategories(referenceCategories),
    [referenceCategories],
  );

  const activeFilters = useMemo<CatalogueFilters>(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch],
  );

  const query = useCatalogue(activeFilters, initialData);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const products = query.data?.pages.flatMap((page) => page.data) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;
  const searching = debouncedSearch.length > 0;

  const update = (patch: Partial<CatalogueFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  };

  const reset = () => {
    setSearchInput("");
    setFilters(emptyCatalogueFilters);
  };

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || isFetchingNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void fetchNextPage();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const hasFilters = !isDefaultFilters({ ...filters, search: "" });

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: "auto",
        px: { xs: 2, md: 4 },
        py: { xs: 4, md: 7 },
      }}
    >
      <Box
        className="toolshop-rise"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 4,
          flexWrap: "wrap",
          mb: { xs: 4, md: 5 },
        }}
      >
        <Box sx={{ maxWidth: 700 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 1.75 }}>
            <Box aria-hidden sx={{ width: 28, height: "1px", bgcolor: "primary.main" }} />
            <Typography variant="overline" color="primary.main">
              Catálogo Toolshop
            </Typography>
          </Box>
          <Typography variant="h1" component="h1">
            Ferramentas que mantêm o fio.
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mt: 2, maxWidth: 560, fontSize: "0.9375rem" }}
          >
            Uma seleção viva de ferramentas, equipamento e material de aluguer. Cada
            produto, preço e especificação é lido diretamente da API pública.
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 3.5,
            pb: 0.5,
            borderTop: 1,
            borderColor: "toolshop.border",
            pt: 1.5,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: "1.5rem",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {total ? formatNumber(total) : "—"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              produtos
            </Typography>
          </Box>
          <Box>
            <Typography
              sx={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: "1.5rem",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {referenceBrands.length ? formatNumber(referenceBrands.length) : "—"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              marcas
            </Typography>
          </Box>
        </Box>
      </Box>

      <TextField
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        placeholder="Procurar no catálogo…"
        fullWidth
        autoComplete="off"
        sx={{
          maxWidth: 640,
          mb: 3,
          "& .MuiOutlinedInput-root": {
            height: 52,
            bgcolor: "background.paper",
            fontSize: "0.9375rem",
          },
        }}
        slotProps={{
          htmlInput: { "aria-label": "Procurar no catálogo" },
          input: {
            startAdornment: <SearchIcon sx={{ fontSize: 20, mr: 1, color: "text.secondary" }} />,
          },
        }}
      />

      {searching ? (
        <Alert severity="info" sx={{ mb: 3 }} icon={false}>
          Modo de pesquisa ativo. O endpoint de pesquisa aceita apenas um termo e uma
          página, pelo que os filtros de marca, categoria, aluguer e preço ficam suspensos
          enquanto procura por “{debouncedSearch}”.
        </Alert>
      ) : null}

      <Paper
        variant="outlined"
        sx={{ borderColor: "toolshop.border", mb: 3.5, overflow: "hidden", borderRadius: "4px" }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            px: 2.25,
            py: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <TuneIcon sx={{ fontSize: 17, color: "text.secondary" }} />
            <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>Filtros</Typography>
            {hasFilters ? (
              <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                Ativos
              </Typography>
            ) : null}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {hasFilters || searching ? (
              <Button size="small" variant="text" onClick={reset}>
                Limpar tudo
              </Button>
            ) : null}
            <Button
              size="small"
              variant="text"
              onClick={() => setShowFilters((value) => !value)}
              aria-expanded={showFilters}
            >
              {showFilters ? "Ocultar" : "Mostrar"}
            </Button>
          </Box>
        </Box>

        <Collapse in={showFilters}>
          <Divider />
          <Box
            sx={{
              p: 2.25,
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <TextField
              select
              label="Marca"
              size="small"
              value={filters.brand}
              onChange={(event) => update({ brand: event.target.value })}
              disabled={searching}
              helperText={searching ? "Indisponível durante a pesquisa" : undefined}
            >
              <MenuItem value="">Todas as marcas</MenuItem>
              {referenceBrands.map((brand) => (
                <MenuItem key={brand.id} value={brand.id}>
                  {brand.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Categoria"
              size="small"
              value={filters.category}
              onChange={(event) => update({ category: event.target.value })}
              disabled={searching || reference.isLoading}
              helperText={searching ? "Indisponível durante a pesquisa" : undefined}
            >
              <MenuItem value="">Todas as categorias</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {`${"\u00A0\u00A0".repeat(category.depth)}${category.name}`}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Ordenar"
              size="small"
              value={filters.sort}
              onChange={(event) => update({ sort: event.target.value })}
              disabled={searching}
              helperText={searching ? "Indisponível durante a pesquisa" : undefined}
            >
              {SORT_OPTIONS.map((option) => (
                <MenuItem key={option.value || "default"} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <Box>
              <Typography
                component="span"
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 0.75, fontWeight: 600 }}
              >
                Intervalo de preço (€)
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <TextField
                  size="small"
                  type="number"
                  placeholder="Mín."
                  value={filters.minPrice}
                  onChange={(event) => update({ minPrice: event.target.value })}
                  disabled={searching}
                  slotProps={{ htmlInput: { min: 0, "aria-label": "Preço mínimo" } }}
                />
                <Typography variant="caption" color="text.secondary">
                  a
                </Typography>
                <TextField
                  size="small"
                  type="number"
                  placeholder="Máx."
                  value={filters.maxPrice}
                  onChange={(event) => update({ maxPrice: event.target.value })}
                  disabled={searching}
                  slotProps={{ htmlInput: { min: 0, "aria-label": "Preço máximo" } }}
                />
              </Box>
            </Box>

            <Box sx={{ gridColumn: { xs: "auto", lg: "1 / -1" } }}>
              <ToggleButtonGroup
                size="small"
                exclusive
                value={filters.rental}
                onChange={(_event, value: string | null) => update({ rental: value ?? "" })}
                aria-label="Tipo de oferta"
              >
                <ToggleButton value="" disabled={searching}>
                  Tudo
                </ToggleButton>
                <ToggleButton value="false" disabled={searching}>
                  Compra
                </ToggleButton>
                <ToggleButton value="true" disabled={searching}>
                  Aluguer
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        </Collapse>
      </Paper>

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
          flexWrap: "wrap",
        }}
      >
        <Typography variant="body2" color="text.secondary" aria-live="polite">
          {query.isLoading
            ? "A carregar produtos…"
            : `A mostrar ${formatNumber(products.length)} de ${formatNumber(total)} ${
                total === 1 ? "produto" : "produtos"
              }`}
        </Typography>
        {total > 0 ? (
          <Typography variant="caption" color="text.disabled">
            {pluralise(total, "resultado")} · 9 por página (limite da API)
          </Typography>
        ) : null}
      </Box>

      {query.isError ? (
        <AppErrorState
          message="Não foi possível carregar o catálogo. O serviço de prática pode estar temporariamente indisponível."
          onRetry={() => void query.refetch()}
        />
      ) : null}

      {query.isLoading ? (
        <AppLoadingState variant="cards" rows={6} label="A carregar produtos" />
      ) : null}

      {!query.isLoading && !query.isError && products.length === 0 ? (
        <AppEmptyState
          icon={<Inventory2OutlinedIcon />}
          title={searching ? "Nenhum produto corresponde à pesquisa" : "Nenhum produto corresponde aos filtros"}
          description={
            searching
              ? "Experimente um termo mais abrangente. A pesquisa corresponde apenas a nomes de produtos."
              : "Alivie ou limpe os filtros para ver mais do catálogo."
          }
          action={
            <AppButton variant="outlined" onClick={reset}>
              Limpar filtros
            </AppButton>
          }
        />
      ) : null}

      {products.length > 0 ? (
        <>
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
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                href={`/catalogue/${product.id}`}
                priority={index < 3}
              />
            ))}
          </Box>

          <Box ref={sentinelRef} sx={{ display: "flex", justifyContent: "center", py: 5 }}>
            {hasNextPage ? (
              <Button
                variant="outlined"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
                startIcon={isFetchingNextPage ? <CircularProgress size={14} /> : undefined}
              >
                {isFetchingNextPage ? "A carregar mais…" : "Carregar mais produtos"}
              </Button>
            ) : (
              <Typography variant="caption" color="text.disabled">
                Chegou ao fim do catálogo.
              </Typography>
            )}
          </Box>
        </>
      ) : null}
    </Box>
  );
}

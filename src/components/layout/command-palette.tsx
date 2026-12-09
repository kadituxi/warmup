"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Dialog from "@mui/material/Dialog";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import SearchIcon from "@mui/icons-material/Search";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import { browserFetch } from "@/lib/api/browser";
import { queryKeys } from "@/lib/query/query-client";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { isAdmin, type PaginatedProducts, type PaginatedUsers, type User } from "@/types/domain";
import type { SvgIconComponent } from "@mui/icons-material";

type PaletteItem = {
  id: string;
  group: "Navegar" | "Produtos" | "Utilizadores";
  label: string;
  description?: string;
  href: string;
  icon: SvgIconComponent;
};

const quickLinks: PaletteItem[] = [
  { id: "nav-dashboard", group: "Navegar", label: "Visão geral", description: "Saúde do catálogo", href: "/dashboard", icon: DashboardOutlinedIcon },
  { id: "nav-products", group: "Navegar", label: "Produtos", description: "Gerir o catálogo", href: "/products", icon: Inventory2OutlinedIcon },
  { id: "nav-users", group: "Navegar", label: "Utilizadores", description: "Contas e acessos", href: "/users", icon: PeopleAltOutlinedIcon },
  { id: "nav-catalogue", group: "Navegar", label: "Catálogo", description: "Montra pública", href: "/catalogue", icon: StorefrontOutlinedIcon },
];

export function CommandPalette({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: User;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const debounced = useDebouncedValue(query.trim(), 250);
  const admin = isAdmin(user);
  const searching = debounced.length >= 2;

  const productsQuery = useQuery({
    queryKey: queryKeys.products.search(debounced, 1),
    queryFn: () =>
      browserFetch<PaginatedProducts>(
        `/api/products/search?q=${encodeURIComponent(debounced)}&page=1`,
      ),
    enabled: open && searching,
    staleTime: 20_000,
  });

  const usersQuery = useQuery({
    queryKey: queryKeys.users.search(debounced, 1),
    queryFn: () =>
      browserFetch<PaginatedUsers>(`/api/users/search?q=${encodeURIComponent(debounced)}&page=1`),
    enabled: open && searching && admin,
    staleTime: 20_000,
  });

  const items = useMemo<PaletteItem[]>(() => {
    if (!searching) {
      return quickLinks.filter((item) => item.id !== "nav-users" || admin);
    }
    const products =
      productsQuery.data?.data.map((product) => ({
        id: `product-${product.id}`,
        group: "Produtos" as const,
        label: product.name,
        description: [product.brand?.name, product.category?.name].filter(Boolean).join(" · "),
        href: admin ? `/products/${product.id}` : `/catalogue/${product.id}`,
        icon: Inventory2OutlinedIcon,
      })) ?? [];
    const users =
      usersQuery.data?.data.map((account) => ({
        id: `user-${account.id}`,
        group: "Utilizadores" as const,
        label: `${account.first_name} ${account.last_name}`,
        description: account.email,
        href: `/users/${account.id}`,
        icon: PersonOutlineIcon,
      })) ?? [];
    return [...products, ...users];
  }, [searching, admin, productsQuery.data, usersQuery.data]);

  const active = items.length ? Math.min(activeIndex, items.length - 1) : 0;

  const closePalette = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const navigate = (item: PaletteItem) => {
    closePalette();
    router.push(item.href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (items.length ? (index + 1) % items.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (items.length ? (index - 1 + items.length) % items.length : 0));
    } else if (event.key === "Enter" && items[active]) {
      event.preventDefault();
      navigate(items[active]);
    }
  };

  const loading = searching && (productsQuery.isFetching || (admin && usersQuery.isFetching));
  const failed = searching && (productsQuery.isError || (admin && usersQuery.isError));

  const groups = items.reduce<Record<string, { item: PaletteItem; index: number }[]>>(
    (accumulator, item, index) => {
      const key = searching ? item.group : "Navegar";
      accumulator[key] = accumulator[key] ?? [];
      accumulator[key].push({ item, index });
      return accumulator;
    },
    {},
  );

  return (
    <Dialog
      open={open}
      onClose={closePalette}
      fullWidth
      maxWidth="sm"
      aria-label="Procurar no Toolshop"
      onKeyDown={onKeyDown}
      slotProps={{
        paper: {
          sx: {
            position: "fixed",
            top: { xs: 16, sm: "10vh" },
            m: 0,
            overflow: "hidden",
            border: 1,
            borderColor: "toolshop.border",
          },
        },
      }}
    >
      <Box sx={{ p: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <TextField
          autoFocus
          fullWidth
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          placeholder="Procurar produtos, utilizadores ou saltar para uma página…"
          slotProps={{
            htmlInput: {
              role: "combobox",
              "aria-expanded": true,
              "aria-controls": "command-results",
              "aria-activedescendant": items[active] ? `command-${items[active].id}` : undefined,
              "aria-label": "Procurar produtos, utilizadores ou páginas",
            },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 19 }} />
                </InputAdornment>
              ),
              endAdornment: loading ? (
                <InputAdornment position="end">
                  <CircularProgress size={16} />
                </InputAdornment>
              ) : null,
            },
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              border: 0,
              boxShadow: "none",
              "& fieldset": { border: 0 },
              "&.Mui-focused": { boxShadow: "none" },
            },
          }}
        />
      </Box>

      <Box
        id="command-results"
        role="listbox"
        aria-label="Resultados da pesquisa"
        sx={{ maxHeight: "52vh", overflowY: "auto", p: 1 }}
      >
        {failed ? (
          <Box sx={{ px: 2, py: 3, textAlign: "center" }}>
            <Typography variant="body2" color="error.main">
              A pesquisa está temporariamente indisponível.
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Verifique a ligação à API e tente novamente.
            </Typography>
          </Box>
        ) : null}

        {!failed && items.length === 0 && !loading ? (
          <Box sx={{ px: 2, py: 4, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              {searching ? `Sem resultados para “${debounced}”.` : "Comece a escrever para procurar no catálogo."}
            </Typography>
          </Box>
        ) : null}

        {!failed &&
          Object.entries(groups).map(([group, entries]) => (
            <Box key={group} sx={{ mb: 0.5 }}>
              <Typography
                variant="overline"
                sx={{ display: "block", px: 1.5, py: 0.75, color: "text.disabled", fontSize: "0.625rem" }}
              >
                {group}
              </Typography>
              {entries.map(({ item, index }) => {
                const Icon = item.icon;
                return (
                  <ButtonBase
                    key={item.id}
                    id={`command-${item.id}`}
                    role="option"
                    aria-selected={index === active}
                    onClick={() => navigate(item)}
                    onMouseEnter={() => setActiveIndex(index)}
                    sx={{
                      width: "100%",
                      justifyContent: "flex-start",
                      gap: 1.25,
                      px: 1.5,
                      py: 1,
                      borderRadius: "6px",
                      textAlign: "left",
                      bgcolor: index === active ? "toolshop.accentSoft" : "transparent",
                      "&:hover": { bgcolor: "toolshop.accentSoft" },
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: "6px",
                        display: "grid",
                        placeItems: "center",
                        bgcolor: index === active ? "background.paper" : "toolshop.subtle",
                        color: index === active ? "primary.main" : "text.secondary",
                        flexShrink: 0,
                      }}
                    >
                      <Icon sx={{ fontSize: 16 }} />
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontSize: "0.8125rem", fontWeight: 500 }} noWrap>
                        {item.label}
                      </Typography>
                      {item.description ? (
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                          {item.description}
                        </Typography>
                      ) : null}
                    </Box>
                    {index === active ? (
                      <ArrowForwardIcon sx={{ fontSize: 15, color: "text.secondary" }} />
                    ) : null}
                  </ButtonBase>
                );
              })}
            </Box>
          ))}
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          px: 2,
          py: 1,
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "toolshop.subtle",
        }}
      >
        <Typography variant="caption" color="text.secondary">
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> navegar
        </Typography>
        <Typography variant="caption" color="text.secondary">
          <Kbd>↵</Kbd> abrir
        </Typography>
        <Typography variant="caption" color="text.secondary">
          <Kbd>esc</Kbd> fechar
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.disabled">
          Pesquisa o catálogo em tempo real
        </Typography>
      </Box>
    </Dialog>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <Box
      component="kbd"
      sx={{
        fontFamily: "var(--font-mono), monospace",
        fontSize: "0.625rem",
        px: 0.5,
        py: 0.125,
        border: 1,
        borderColor: "toolshop.borderStrong",
        borderBottomWidth: 2,
        borderRadius: "3px",
        bgcolor: "background.paper",
      }}
    >
      {children}
    </Box>
  );
}

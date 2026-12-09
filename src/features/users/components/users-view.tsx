"use client";

import { useState } from "react";
import NextLink from "next/link";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppEmptyState } from "@/components/ui/app-empty-state";
import { AppErrorState } from "@/components/ui/app-error-state";
import { AppLoadingState } from "@/components/ui/app-loading-state";
import { AppPageHeader } from "@/components/ui/app-page-header";
import { AppSearchField } from "@/components/ui/app-search-field";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { useUserSearch, useUsers } from "@/features/users/hooks/use-users";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatNumber, initials, roleLabel } from "@/lib/format";
import type { PaginatedUsers } from "@/types/domain";

export function UsersView({ initial }: { initial?: PaginatedUsers }) {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim(), 350);
  const [page, setPage] = useState(1);
  const searching = debounced.length > 0;

  const listQuery = useUsers(page, !searching, initial);
  const searchQuery = useUserSearch(debounced, page, searching);
  const query = searching ? searchQuery : listQuery;

  const users = query.data?.data ?? [];
  const total = query.data?.total ?? 0;
  const lastPage = query.data?.last_page ?? 1;

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs items={[{ label: "Operações" }, { label: "Utilizadores" }]} />
      <Box sx={{ mt: 1.5 }}>
        <AppPageHeader
          eyebrow="Equipa"
          title="Utilizadores"
          description="Contas registadas no serviço Practice Software Testing. Consulte funções, estado de acesso e dados de contacto."
          meta={
            <Typography variant="caption" color="text.secondary">
              {total > 0 ? `${formatNumber(total)} contas registadas` : "Acesso restrito a administradores"}
            </Typography>
          }
        />
      </Box>

      <Box sx={{ mb: 3, maxWidth: 420 }}>
        <AppSearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Procurar utilizadores…"
          label="Procurar utilizadores"
          width="100%"
        />
      </Box>

      <Paper variant="outlined" sx={{ borderColor: "toolshop.border", overflow: "hidden", borderRadius: "4px" }}>
        {query.isError ? (
          <AppErrorState
            message="Não foi possível carregar os utilizadores. Confirme a ligação à API e tente novamente."
            onRetry={() => void query.refetch()}
          />
        ) : query.isLoading && users.length === 0 ? (
          <Box sx={{ p: 2 }}>
            <AppLoadingState rows={6} label="A carregar utilizadores" />
          </Box>
        ) : users.length === 0 ? (
          <AppEmptyState
            icon={<PeopleAltOutlinedIcon />}
            title="Nenhum utilizador encontrado"
            description="Experimente outro termo de pesquisa."
            action={
              search ? (
                <Button variant="outlined" size="small" onClick={() => setSearch("")}>
                  Limpar pesquisa
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <TableContainer className="toolshop-scroll-x">
              <Table size="small" aria-label="Lista de utilizadores">
                <TableHead>
                  <TableRow>
                    <TableCell>Utilizador</TableCell>
                    <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Função</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>Contacto</TableCell>
                    <TableCell align="right" sx={{ width: 72 }}>
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                          <Avatar
                            variant="rounded"
                            sx={{ width: 34, height: 34, borderRadius: "3px", fontSize: "0.6875rem" }}
                          >
                            {initials(user.first_name, user.last_name)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              component={NextLink}
                              href={`/users/${user.id}`}
                              sx={{
                                display: "block",
                                fontSize: "0.8125rem",
                                fontWeight: 600,
                                color: "text.primary",
                                textDecoration: "none",
                                maxWidth: { xs: 180, sm: 300 },
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                "&:hover": { color: "primary.main" },
                              }}
                            >
                              {user.first_name} {user.last_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {user.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                        <Typography variant="body2" color="text.secondary" sx={{ textTransform: "capitalize" }}>
                          {roleLabel(user.role)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <AppStatusBadge
                          label={user.enabled === false ? "Inativo" : "Ativo"}
                          tone={user.enabled === false ? "error" : "success"}
                          dot
                        />
                      </TableCell>
                      <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                        <Typography variant="caption" color="text.secondary">
                          {user.phone || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Ver ficha">
                          <IconButton
                            component={NextLink}
                            href={`/users/${user.id}`}
                            size="small"
                            aria-label={`Ver ficha de ${user.first_name} ${user.last_name}`}
                          >
                            <ArrowForwardIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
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
                {formatNumber(total)} {total === 1 ? "utilizador" : "utilizadores"} · página{" "}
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

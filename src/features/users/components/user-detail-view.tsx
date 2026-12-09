"use client";

import { useState, type FormEvent } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppButton } from "@/components/ui/app-button";
import { AppConfirmDialog } from "@/components/ui/app-confirm-dialog";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { CopyableId } from "@/components/ui/copyable-id";
import { useToast } from "@/components/feedback/toast-provider";
import { useDeleteUser, useUpdateUser } from "@/features/users/hooks/use-users";
import { adminUserUpdateSchema } from "@/features/users/schemas/user.schema";
import { formatDate, initials, roleLabel } from "@/lib/format";
import { zodFieldErrors } from "@/lib/validation/zod";
import type { User } from "@/types/domain";

type UserForm = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: string;
  street: string;
  house_number: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  enabled: boolean;
};

function toForm(user: User): UserForm {
  return {
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone ?? "",
    dob: user.dob ? user.dob.slice(0, 10) : "",
    street: user.address?.street ?? "",
    house_number: user.address?.house_number ?? "",
    city: user.address?.city ?? "",
    state: user.address?.state ?? "",
    country: user.address?.country ?? "",
    postal_code: user.address?.postal_code ?? "",
    enabled: user.enabled !== false,
  };
}

function flattenErrors(errors: Record<string, string>): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [field, message] of Object.entries(errors)) {
    output[field.replace(/^address\./, "")] = message;
  }
  return output;
}

export function UserDetailView({ user, isSelf }: { user: User; isSelf: boolean }) {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState<UserForm>(() => toForm(user));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const set = (patch: Partial<UserForm>) => setForm((current) => ({ ...current, ...patch }));

  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    setFormError(null);
    const candidate = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      dob: form.dob || undefined,
      address: {
        street: form.street.trim(),
        house_number: form.house_number.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        postal_code: form.postal_code.trim(),
      },
      enabled: form.enabled,
    };
    const parsed = adminUserUpdateSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors(flattenErrors(zodFieldErrors(parsed.error)));
      setFormError("Reveja os campos assinalados.");
      return;
    }
    setErrors({});
    try {
      await updateUser.mutateAsync({
        userId: user.id,
        patch: {
          first_name: candidate.first_name,
          last_name: candidate.last_name,
          email: candidate.email,
          phone: candidate.phone,
          dob: candidate.dob,
          address: candidate.address,
          enabled: isSelf ? undefined : candidate.enabled,
        },
      });
      notify("Utilizador atualizado.");
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Não foi possível guardar as alterações.");
    }
  };

  const remove = async () => {
    setDeleteError(null);
    try {
      await deleteUser.mutateAsync(user.id);
      notify("Utilizador eliminado.");
      router.push("/users");
      router.refresh();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Não foi possível eliminar o utilizador.");
    }
  };

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs
        items={[
          { label: "Operações" },
          { label: "Utilizadores", href: "/users" },
          { label: `${user.first_name} ${user.last_name}` },
        ]}
      />

      <Box
        sx={{
          mt: 2,
          mb: 4,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 3,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
          <Avatar
            variant="rounded"
            sx={{ width: 56, height: 56, borderRadius: "4px", fontSize: "1rem" }}
          >
            {initials(user.first_name, user.last_name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75, flexWrap: "wrap" }}>
              <AppStatusBadge
                label={roleLabel(user.role)}
                tone={user.role === "admin" ? "accent" : "neutral"}
                dot={false}
              />
              <AppStatusBadge
                label={user.enabled === false ? "Inativo" : "Ativo"}
                tone={user.enabled === false ? "error" : "success"}
              />
              {isSelf ? <AppStatusBadge label="A sua conta" tone="info" dot={false} /> : null}
            </Box>
            <Typography variant="h1" component="h1" id="page-title" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
              {user.first_name} {user.last_name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user.email}
            </Typography>
          </Box>
        </Box>
        <Button
          component={NextLink}
          href="/users"
          variant="outlined"
          size="small"
          startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
        >
          Voltar
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
          gap: { xs: 3, md: 4 },
          alignItems: "start",
        }}
      >
        <Paper
          variant="outlined"
          sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3.5 }, borderRadius: "4px" }}
        >
          <Typography variant="h2" component="h2" sx={{ fontSize: "1.5rem" }}>
            Dados do utilizador
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            Atualize os dados pessoais e o estado de acesso da conta.
          </Typography>

          <Box component="form" noValidate onSubmit={save} sx={{ display: "grid", gap: 2 }}>
            {formError ? <Alert severity="error">{formError}</Alert> : null}
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField
                label="Nome"
                value={form.first_name}
                onChange={(event) => set({ first_name: event.target.value })}
                required
                error={Boolean(errors.first_name)}
                helperText={errors.first_name}
              />
              <TextField
                label="Apelido"
                value={form.last_name}
                onChange={(event) => set({ last_name: event.target.value })}
                required
                error={Boolean(errors.last_name)}
                helperText={errors.last_name}
              />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField
                label="E-mail"
                type="email"
                value={form.email}
                onChange={(event) => set({ email: event.target.value })}
                required
                error={Boolean(errors.email)}
                helperText={errors.email}
              />
              <TextField
                label="Telefone"
                type="tel"
                value={form.phone}
                onChange={(event) => set({ phone: event.target.value })}
                error={Boolean(errors.phone)}
                helperText={errors.phone}
              />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField
                label="Data de nascimento"
                type="date"
                value={form.dob}
                onChange={(event) => set({ dob: event.target.value })}
                error={Boolean(errors.dob)}
                helperText={errors.dob}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.enabled}
                      onChange={(event) => set({ enabled: event.target.checked })}
                      disabled={isSelf}
                    />
                  }
                  label="Conta ativa"
                />
              </Box>
            </Box>

            <Divider sx={{ my: 0.5 }} />
            <Typography variant="overline" color="text.secondary" sx={{ fontSize: "0.5625rem" }}>
              Endereço
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.5fr 0.5fr" }, gap: 2 }}>
              <TextField label="Rua" value={form.street} onChange={(event) => set({ street: event.target.value })} />
              <TextField
                label="Número"
                value={form.house_number}
                onChange={(event) => set({ house_number: event.target.value })}
              />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField label="Cidade" value={form.city} onChange={(event) => set({ city: event.target.value })} />
              <TextField label="Distrito" value={form.state} onChange={(event) => set({ state: event.target.value })} />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField label="País" value={form.country} onChange={(event) => set({ country: event.target.value })} />
              <TextField
                label="Código postal"
                value={form.postal_code}
                onChange={(event) => set({ postal_code: event.target.value })}
              />
            </Box>

            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
              <AppButton type="submit" variant="contained" loading={updateUser.isPending}>
                Guardar alterações
              </AppButton>
            </Box>
          </Box>
        </Paper>

        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, md: 3.5 } }}>
          <Paper variant="outlined" sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3 }, borderRadius: "4px" }}>
            <Typography variant="h2" component="h2" sx={{ fontSize: "1.25rem" }}>
              Registo da conta
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: 2 }}>
              {[
                { label: "Função", value: roleLabel(user.role) },
                { label: "Criada em", value: formatDate(user.created_at) },
                { label: "Provedor", value: user.provider || "Local" },
                { label: "2FA", value: user.totp_enabled ? "Ativo" : "Inativo" },
              ].map((row, index) => (
                <Box
                  key={row.label}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    py: 1.1,
                    borderTop: index === 0 ? 1 : 0,
                    borderBottom: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography component="dt" variant="body2" color="text.secondary">
                    {row.label}
                  </Typography>
                  <Typography component="dd" sx={{ m: 0, fontSize: "0.8125rem", fontWeight: 500 }}>
                    {row.value}
                  </Typography>
                </Box>
              ))}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 2,
                  py: 1.1,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography component="dt" variant="body2" color="text.secondary">
                  ID
                </Typography>
                <Box component="dd" sx={{ m: 0 }}>
                  <CopyableId value={user.id} />
                </Box>
              </Box>
            </Box>
          </Paper>

          <Box
            sx={{
              border: 1,
              borderColor: "toolshop.border",
              borderRadius: "4px",
              p: { xs: 2.5, md: 3 },
            }}
          >
            <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>Zona de risco</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
              {isSelf
                ? "Não pode eliminar a sua própria conta enquanto tem sessão iniciada."
                : "Eliminar a conta remove o acesso de forma permanente."}
            </Typography>
            <Button
              variant="outlined"
              color="error"
              size="small"
              sx={{ mt: 2 }}
              disabled={isSelf}
              onClick={() => setDeleteOpen(true)}
            >
              Eliminar utilizador
            </Button>
          </Box>
        </Box>
      </Box>

      <AppConfirmDialog
        open={deleteOpen}
        title="Eliminar utilizador"
        description={`Eliminar a conta de ${user.first_name} ${user.last_name}? Esta ação não pode ser desfeita.`}
        confirmLabel="Eliminar conta"
        cancelLabel="Cancelar"
        destructive
        loading={deleteUser.isPending}
        error={deleteError}
        onConfirm={() => void remove()}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteError(null);
        }}
      />
    </Box>
  );
}

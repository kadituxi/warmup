"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { yupResolver } from "@hookform/resolvers/yup";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppButton } from "@/components/ui/app-button";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { CopyableId } from "@/components/ui/copyable-id";
import { useToast } from "@/components/feedback/toast-provider";
import { PasswordField } from "@/features/auth/components/password-field";
import { updateProfileAction, changePasswordAction } from "@/features/auth/actions";
import { profileSchema, type ProfileValues } from "@/features/auth/schemas/auth.schema";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/features/auth/schemas/change-password.schema";
import { formatDate, initials } from "@/lib/format";
import { isAdmin, type User } from "@/types/domain";

function defaultsFrom(user: User): ProfileValues {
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
  };
}

export function ProfileView({ user }: { user: User }) {
  const router = useRouter();
  const { notify } = useToast();
  const [profileError, setProfileError] = useState<string | null>(null);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaultsFrom(user),
  });

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: yupResolver(changePasswordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      new_password_confirmation: "",
    },
  });

  const submitProfile = profileForm.handleSubmit(async (values) => {
    setProfileError(null);
    const result = await updateProfileAction(values);
    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (field in values) {
            profileForm.setError(field as keyof ProfileValues, { message });
          }
        }
      }
      setProfileError(result.message ?? "Não foi possível guardar o perfil.");
      return;
    }
    notify("Perfil atualizado.");
    router.refresh();
  });

  const submitPassword = passwordForm.handleSubmit(async (values) => {
    const result = await changePasswordAction(values);
    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (field in values) {
            passwordForm.setError(field as keyof ChangePasswordValues, { message });
          }
        }
      }
      passwordForm.setError("root", {
        message: result.message ?? "Não foi possível alterar a palavra-passe.",
      });
      return;
    }
    notify(result.message ?? "Palavra-passe atualizada.");
    passwordForm.reset({
      current_password: "",
      new_password: "",
      new_password_confirmation: "",
    });
  });

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs items={[{ label: "Operações" }, { label: "Perfil" }]} />

      <Box
        sx={{
          mt: 2,
          mb: 4,
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Avatar variant="rounded" sx={{ width: 56, height: 56, borderRadius: "4px", fontSize: "1rem" }}>
          {initials(user.first_name, user.last_name)}
        </Avatar>
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5, flexWrap: "wrap" }}>
            <AppStatusBadge
              label={isAdmin(user) ? "Administrador" : "Cliente"}
              tone={isAdmin(user) ? "accent" : "neutral"}
              dot={false}
            />
            <AppStatusBadge label="Conta ativa" tone="success" />
          </Box>
          <Typography variant="h1" component="h1" id="page-title" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
            {user.first_name} {user.last_name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user.email}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.5fr) minmax(0, 1fr)" },
          gap: { xs: 3, md: 4 },
          alignItems: "start",
        }}
      >
        <Paper
          variant="outlined"
          sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3.5 }, borderRadius: "4px" }}
        >
          <Typography variant="h2" component="h2" sx={{ fontSize: "1.5rem" }}>
            Dados pessoais
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            Estes dados acompanham a sua conta no serviço Toolshop.
          </Typography>

          <Box component="form" noValidate onSubmit={submitProfile} sx={{ display: "grid", gap: 2 }}>
            {profileError ? <Alert severity="error">{profileError}</Alert> : null}
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField
                label="Nome"
                required
                {...profileForm.register("first_name")}
                error={Boolean(profileForm.formState.errors.first_name)}
                helperText={profileForm.formState.errors.first_name?.message}
              />
              <TextField
                label="Apelido"
                required
                {...profileForm.register("last_name")}
                error={Boolean(profileForm.formState.errors.last_name)}
                helperText={profileForm.formState.errors.last_name?.message}
              />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField
                label="E-mail"
                type="email"
                required
                {...profileForm.register("email")}
                error={Boolean(profileForm.formState.errors.email)}
                helperText={profileForm.formState.errors.email?.message}
              />
              <TextField
                label="Telefone"
                type="tel"
                {...profileForm.register("phone")}
                error={Boolean(profileForm.formState.errors.phone)}
                helperText={profileForm.formState.errors.phone?.message}
              />
            </Box>
            <TextField
              label="Data de nascimento"
              type="date"
              {...profileForm.register("dob")}
              error={Boolean(profileForm.formState.errors.dob)}
              helperText={profileForm.formState.errors.dob?.message}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <Divider sx={{ my: 0.5 }} />
            <Typography variant="overline" color="text.secondary" sx={{ fontSize: "0.5625rem" }}>
              Endereço
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.5fr 0.5fr" }, gap: 2 }}>
              <TextField label="Rua" {...profileForm.register("street")} />
              <TextField label="Número" {...profileForm.register("house_number")} />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField label="Cidade" {...profileForm.register("city")} />
              <TextField label="Distrito" {...profileForm.register("state")} />
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField label="País" {...profileForm.register("country")} />
              <TextField label="Código postal" {...profileForm.register("postal_code")} />
            </Box>

            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
              <AppButton type="submit" variant="contained" loading={profileForm.formState.isSubmitting}>
                Guardar perfil
              </AppButton>
            </Box>
          </Box>
        </Paper>

        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, md: 3.5 } }}>
          <Paper variant="outlined" sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3 }, borderRadius: "4px" }}>
            <Typography variant="h2" component="h2" sx={{ fontSize: "1.25rem" }}>
              Conta
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: 2 }}>
              {[
                { label: "Função", value: isAdmin(user) ? "Administrador" : "Cliente" },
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

          <Paper variant="outlined" sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3 }, borderRadius: "4px" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
              <LockOutlinedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
              <Typography variant="h2" component="h2" sx={{ fontSize: "1.25rem" }}>
                Segurança
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Altere a palavra-passe da conta.
            </Typography>

            <Box component="form" noValidate onSubmit={submitPassword} sx={{ display: "grid", gap: 2 }}>
              {passwordForm.formState.errors.root?.message ? (
                <Alert severity="error">{passwordForm.formState.errors.root.message}</Alert>
              ) : null}
              <PasswordField
                label="Palavra-passe atual"
                autoComplete="current-password"
                required
                {...passwordForm.register("current_password")}
                error={Boolean(passwordForm.formState.errors.current_password)}
                helperText={passwordForm.formState.errors.current_password?.message}
              />
              <PasswordField
                label="Nova palavra-passe"
                autoComplete="new-password"
                required
                {...passwordForm.register("new_password")}
                error={Boolean(passwordForm.formState.errors.new_password)}
                helperText={
                  passwordForm.formState.errors.new_password?.message ??
                  "8+ caracteres, maiúsculas e minúsculas, um número e um símbolo."
                }
              />
              <PasswordField
                label="Confirmar nova palavra-passe"
                autoComplete="new-password"
                required
                {...passwordForm.register("new_password_confirmation")}
                error={Boolean(passwordForm.formState.errors.new_password_confirmation)}
                helperText={passwordForm.formState.errors.new_password_confirmation?.message}
              />
              <AppButton type="submit" variant="outlined" loading={passwordForm.formState.isSubmitting}>
                Alterar palavra-passe
              </AppButton>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

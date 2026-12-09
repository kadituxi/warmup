"use client";

import { useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import Link from "@mui/material/Link";
import Divider from "@mui/material/Divider";
import InputAdornment from "@mui/material/InputAdornment";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import { AppButton } from "@/components/ui/app-button";
import { PasswordField } from "@/features/auth/components/password-field";
import { loginSchema, type LoginValues } from "@/features/auth/schemas/auth.schema";
import { loginAction } from "@/features/auth/actions";

export function LoginForm({ nextPath, registered }: { nextPath: string; registered?: boolean }) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(
    registered ? "Conta criada. Inicie sessão com as suas novas credenciais." : null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setNotice(null);
    const result = await loginAction(values);
    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (field === "email" || field === "password") {
            setError(field, { message });
          }
        }
      }
      setFormError(result.message ?? "Não foi possível iniciar sessão. Verifique as credenciais.");
      return;
    }
    router.replace(nextPath);
    router.refresh();
  });

  return (
    <Box>
      <Typography variant="h2" component="h1" sx={{ fontSize: { xs: "1.6rem", sm: "1.875rem" } }}>
        Iniciar sessão
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3.5 }}>
        Introduza os seus dados para aceder à consola do Toolshop.
      </Typography>

      {notice ? (
        <Alert severity="info" sx={{ mb: 2.5 }} role="status">
          {notice}
        </Alert>
      ) : null}
      {formError ? (
        <Alert severity="error" sx={{ mb: 2.5 }} role="alert">
          {formError}
        </Alert>
      ) : null}
      {errors.root?.message ? (
        <Alert severity="error" sx={{ mb: 2.5 }} role="alert">
          {errors.root.message}
        </Alert>
      ) : null}

      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2 }}>
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="E-mail"
              type="email"
              autoComplete="email"
              autoFocus
              required
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutlineIcon sx={{ fontSize: 19 }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordField
              {...field}
              label="Palavra-passe"
              autoComplete="current-password"
              required
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: -0.5 }}>
          <Link component={NextLink} href="/forgot-password" variant="caption" underline="hover">
            Esqueceu-se da palavra-passe?
          </Link>
        </Box>

        <AppButton
          type="submit"
          variant="contained"
          size="large"
          loading={isSubmitting}
          fullWidth
          sx={{ mt: 0.5, minHeight: 48, fontSize: "0.9375rem" }}
        >
          Continuar
        </AppButton>
      </Box>

      <Divider sx={{ my: 3 }}>
        <Typography component="span" variant="caption" color="text.disabled" sx={{ px: 1.25 }}>
          Novo no Toolshop?
        </Typography>
      </Divider>

      <AppButton
        component={NextLink}
        href="/register"
        variant="outlined"
        size="large"
        fullWidth
        sx={{ minHeight: 46 }}
      >
        Criar conta
      </AppButton>
    </Box>
  );
}

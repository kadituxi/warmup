"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import Link from "@mui/material/Link";
import { AppButton } from "@/components/ui/app-button";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/features/auth/schemas/auth.schema";
import { forgotPasswordAction } from "@/features/auth/actions";

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await forgotPasswordAction(values);
    if (!result.ok) {
      setFormError(result.message ?? "Não foi possível enviar o pedido.");
      return;
    }
    setMessage(result.message ?? "Se existir uma conta, foi pedida uma ligação de reposição.");
  });

  return (
    <Box>
      <Typography variant="h2" component="h1" sx={{ fontSize: { xs: "1.6rem", sm: "1.875rem" } }}>
        Recuperar palavra-passe
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3.5 }}>
        Indique o e-mail associado à conta e enviaremos um pedido de reposição.
      </Typography>

      {message ? (
        <Alert severity="success" sx={{ mb: 2 }} role="status">
          {message}
        </Alert>
      ) : null}
      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }} role="alert">
          {formError}
        </Alert>
      ) : null}

      {!message ? (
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
              />
            )}
          />
          {errors.root?.message ? (
            <Alert severity="error" role="alert">
              {errors.root.message}
            </Alert>
          ) : null}
          <AppButton
            type="submit"
            variant="contained"
            size="large"
            loading={isSubmitting}
            fullWidth
            sx={{ minHeight: 48, fontSize: "0.9375rem" }}
          >
            Pedir reposição
          </AppButton>
        </Box>
      ) : null}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: "center" }}>
        <Link component={NextLink} href="/login" fontWeight={700} underline="hover">
          Voltar ao início de sessão
        </Link>
      </Typography>
    </Box>
  );
}

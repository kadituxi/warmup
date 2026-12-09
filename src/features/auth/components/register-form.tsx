"use client";

import { useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, type Control, type FieldValues, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import Link from "@mui/material/Link";
import Divider from "@mui/material/Divider";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { AppButton } from "@/components/ui/app-button";
import { PasswordField } from "@/features/auth/components/password-field";
import { registerSchema, type RegisterValues } from "@/features/auth/schemas/auth.schema";
import { registerAction } from "@/features/auth/actions";

function Field<T extends FieldValues>({
  name,
  control,
  label,
  type = "text",
  autoComplete,
  required,
  helperText,
  password = false,
}: {
  name: Path<T>;
  control: Control<T>;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  helperText?: string;
  password?: boolean;
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const Component = password ? PasswordField : TextField;
        return (
          <Component
            {...field}
            value={field.value ?? ""}
            label={label}
            type={password ? undefined : type}
            autoComplete={autoComplete}
            required={required}
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message ?? helperText}
          />
        );
      }}
    />
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      dob: "",
      street: "",
      house_number: "",
      city: "",
      state: "",
      country: "",
      postal_code: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await registerAction(values);
    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (field in values) {
            setError(field as keyof RegisterValues, { message });
          }
        }
      }
      setFormError(result.message ?? "Não foi possível criar a conta.");
      return;
    }
    if (result.autoLogin) {
      router.replace("/dashboard");
      router.refresh();
    } else {
      router.push("/login?registered=1");
    }
  });

  return (
    <Box>
      <Typography variant="h2" component="h1" sx={{ fontSize: { xs: "1.6rem", sm: "1.875rem" } }}>
        Criar conta
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3.5 }}>
        Comece a explorar o catálogo em menos de um minuto. O acesso de administrador é
        atribuído separadamente pela equipa Toolshop.
      </Typography>

      {formError ? (
        <Alert severity="error" sx={{ mb: 2.5 }} role="alert">
          {formError}
        </Alert>
      ) : null}

      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2 }}>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ display: "block", mt: 0.5, mb: -0.5 }}
        >
          Dados de acesso
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <Field name="first_name" control={control} label="Nome" autoComplete="given-name" required />
          <Field name="last_name" control={control} label="Apelido" autoComplete="family-name" required />
        </Box>
        <Field name="email" control={control} label="E-mail" type="email" autoComplete="email" required />
        <Field
          name="password"
          control={control}
          label="Palavra-passe"
          password
          autoComplete="new-password"
          required
          helperText="8+ caracteres, maiúsculas e minúsculas, um número e um símbolo."
        />
        <Field
          name="confirmPassword"
          control={control}
          label="Confirmar palavra-passe"
          password
          autoComplete="new-password"
          required
        />

        <Accordion
          disableGutters
          elevation={0}
          sx={{
            border: 1,
            borderColor: "toolshop.border",
            borderRadius: "10px !important",
            bgcolor: "transparent",
            "&::before": { display: "none" },
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon fontSize="small" />} sx={{ minHeight: 44 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Dados opcionais de perfil
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 0 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <Field name="phone" control={control} label="Telefone" autoComplete="tel" />
              <Field name="dob" control={control} label="Data de nascimento" type="date" />
              <Field name="street" control={control} label="Rua" autoComplete="address-line1" />
              <Field name="house_number" control={control} label="Número" />
              <Field name="city" control={control} label="Cidade" autoComplete="address-level2" />
              <Field name="state" control={control} label="Distrito" autoComplete="address-level1" />
              <Field name="country" control={control} label="País" autoComplete="country-name" />
              <Field name="postal_code" control={control} label="Código postal" autoComplete="postal-code" />
            </Box>
          </AccordionDetails>
        </Accordion>

        <AppButton
          type="submit"
          variant="contained"
          size="large"
          loading={isSubmitting}
          fullWidth
          sx={{ mt: 0.5, minHeight: 48, fontSize: "0.9375rem" }}
        >
          Criar conta
        </AppButton>
      </Box>

      <Divider sx={{ my: 3 }} />
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
        Já tem conta?{" "}
        <Link component={NextLink} href="/login" fontWeight={700} underline="hover">
          Iniciar sessão
        </Link>
      </Typography>
    </Box>
  );
}

import { z } from "zod";
import { zodFieldErrors } from "@/lib/validation/zod";

export { zodFieldErrors };

const PASSWORD_RULE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const passwordHint =
  "Pelo menos 8 caracteres, com maiúsculas, minúsculas, um número e um símbolo.";

export const loginSchema = z.object({
  email: z.string().min(1, "Indique o seu endereço de e-mail.").email("Indique um endereço de e-mail válido."),
  password: z.string().min(1, "Indique a sua palavra-passe."),
});

export type LoginValues = z.infer<typeof loginSchema>;

function ageFromDate(value: string): number | null {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const beforeBirthday =
    now.getUTCMonth() < date.getUTCMonth() ||
    (now.getUTCMonth() === date.getUTCMonth() && now.getUTCDate() < date.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export const registerSchema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(1, "Indique o seu nome.")
      .max(40, "O nome deve ter no máximo 40 caracteres."),
    last_name: z
      .string()
      .trim()
      .min(1, "Indique o seu apelido.")
      .max(20, "O apelido deve ter no máximo 20 caracteres."),
    email: z
      .string()
      .trim()
      .min(1, "Indique o seu endereço de e-mail.")
      .email("Indique um endereço de e-mail válido.")
      .max(256, "O e-mail deve ter no máximo 256 caracteres."),
    password: z
      .string()
      .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
      .regex(PASSWORD_RULE, passwordHint),
    confirmPassword: z.string().min(1, "Confirme a palavra-passe."),
    phone: z
      .string()
      .trim()
      .max(24, "O telefone deve ter no máximo 24 caracteres.")
      .optional()
      .or(z.literal("")),
    dob: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine((value) => {
        if (!value) return true;
        const age = ageFromDate(value);
        return age !== null && age >= 18 && age <= 75;
      }, "Indique uma data de nascimento para alguém entre os 18 e os 75 anos."),
    street: z.string().trim().max(70, "A rua deve ter no máximo 70 caracteres.").optional(),
    house_number: z
      .string()
      .trim()
      .max(10, "O número deve ter no máximo 10 caracteres.")
      .optional(),
    city: z.string().trim().max(40, "A cidade deve ter no máximo 40 caracteres.").optional(),
    state: z.string().trim().max(40, "O distrito deve ter no máximo 40 caracteres.").optional(),
    country: z.string().trim().max(40, "O país deve ter no máximo 40 caracteres.").optional(),
    postal_code: z
      .string()
      .trim()
      .max(10, "O código postal deve ter no máximo 10 caracteres.")
      .optional(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "As palavras-passe não coincidem.",
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Indique o seu endereço de e-mail.").email("Indique um endereço de e-mail válido."),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const profileSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, "Indique o seu nome.")
    .max(40, "O nome deve ter no máximo 40 caracteres."),
  last_name: z
    .string()
    .trim()
    .min(1, "Indique o seu apelido.")
    .max(20, "O apelido deve ter no máximo 20 caracteres."),
  email: z
    .string()
    .trim()
    .min(1, "Indique o seu endereço de e-mail.")
    .email("Indique um endereço de e-mail válido.")
    .max(256, "O e-mail deve ter no máximo 256 caracteres."),
  phone: z
    .string()
    .trim()
    .max(24, "O telefone deve ter no máximo 24 caracteres.")
    .optional()
    .or(z.literal("")),
  dob: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((value) => {
      if (!value) return true;
      const age = ageFromDate(value);
      return age !== null && age >= 18 && age <= 75;
    }, "Indique uma data de nascimento para alguém entre os 18 e os 75 anos."),
  street: z.string().trim().max(70, "A rua deve ter no máximo 70 caracteres.").optional(),
  house_number: z
    .string()
    .trim()
    .max(10, "O número deve ter no máximo 10 caracteres.")
    .optional(),
  city: z.string().trim().max(40, "A cidade deve ter no máximo 40 caracteres.").optional(),
  state: z.string().trim().max(40, "O distrito deve ter no máximo 40 caracteres.").optional(),
  country: z.string().trim().max(40, "O país deve ter no máximo 40 caracteres.").optional(),
  postal_code: z
    .string()
    .trim()
    .max(10, "O código postal deve ter no máximo 10 caracteres.")
    .optional(),
});

export type ProfileValues = z.infer<typeof profileSchema>;



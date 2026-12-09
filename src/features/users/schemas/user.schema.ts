import { z } from "zod";
import { passwordHint } from "@/features/auth/schemas/auth.schema";

const addressShape = {
  street: z.string().trim().max(70).optional(),
  house_number: z.string().trim().max(10).optional(),
  city: z.string().trim().max(40).optional(),
  state: z.string().trim().max(40).optional(),
  country: z.string().trim().max(40).optional(),
  postal_code: z.string().trim().max(10).optional(),
};

export const adminUserCreateSchema = z.object({
  first_name: z.string().trim().min(1, "O nome é obrigatório.").max(40),
  last_name: z.string().trim().min(1, "O apelido é obrigatório.").max(20),
  email: z.string().trim().email("Indique um endereço de e-mail válido.").max(256),
  password: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres.").regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
    passwordHint,
  ),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  dob: z.string().optional().or(z.literal("")),
  address: z.object(addressShape).optional(),
});

export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;

export const adminUserUpdateSchema = z.object({
  first_name: z.string().trim().min(1).max(40).optional(),
  last_name: z.string().trim().min(1).max(20).optional(),
  email: z.string().trim().email("Indique um endereço de e-mail válido.").max(256).optional(),
  phone: z.string().trim().max(24).optional(),
  dob: z.string().optional(),
  address: z.object(addressShape).optional(),
  enabled: z.boolean().optional(),
});

export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;

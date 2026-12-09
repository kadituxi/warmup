import { z } from "zod";

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const passwordMessage =
  "Pelo menos 8 caracteres, com maiúsculas, minúsculas, um número e um símbolo.";

const personShape = {
  first_name: z.string().trim().min(1, "O nome é obrigatório.").max(40),
  last_name: z.string().trim().min(1, "O apelido é obrigatório.").max(20),
  email: z.string().trim().email("Indique um endereço de e-mail válido.").max(256),
  phone: z.string().trim().max(24, "O telefone deve ter no máximo 24 caracteres.").optional(),
  dob: z.string().optional(),
  street: z.string().trim().max(70).optional(),
  house_number: z.string().trim().max(10).optional(),
  city: z.string().trim().max(40).optional(),
  state: z.string().trim().max(40).optional(),
  country: z.string().trim().max(40).optional(),
  postal_code: z.string().trim().max(10).optional(),
};

export const userCreateFormSchema = z
  .object({
    ...personShape,
    password: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres.").regex(passwordRule, passwordMessage),
    confirmPassword: z.string().min(1, "Confirme a palavra-passe."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "As palavras-passe não coincidem.",
  });

export type UserCreateFormValues = z.infer<typeof userCreateFormSchema>;

export const userEditFormSchema = z.object({
  ...personShape,
  enabled: z.boolean().optional(),
});

export type UserEditFormValues = z.infer<typeof userEditFormSchema>;

export const emptyUserForm: UserCreateFormValues = {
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
};

import * as yup from "yup";
import { passwordHint } from "@/features/auth/schemas/auth.schema";

/**
 * Deliberately isolated Yup usage: the change-password form is the one place
 * where the team standard allows Yup, to demonstrate interoperability with
 * the Zod-first validation layer.
 */
export const changePasswordSchema = yup.object({
  current_password: yup.string().required("Indique a palavra-passe atual."),
  new_password: yup
    .string()
    .required("Indique a nova palavra-passe.")
    .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
      passwordHint,
    ),
  new_password_confirmation: yup
    .string()
    .required("Confirme a nova palavra-passe.")
    .oneOf([yup.ref("new_password")], "As palavras-passe não coincidem."),
});

export type ChangePasswordValues = yup.InferType<typeof changePasswordSchema>;

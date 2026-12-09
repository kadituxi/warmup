import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Recuperar palavra-passe",
  description: "Peça a reposição da palavra-passe Toolshop.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

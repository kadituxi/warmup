import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie uma conta de cliente Toolshop.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}

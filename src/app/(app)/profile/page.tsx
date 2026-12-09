import type { Metadata } from "next";
import { ProfileView } from "@/features/auth/components/profile-view";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Perfil",
  description: "Os seus dados pessoais, segurança e sessão Toolshop.",
};

export default async function ProfilePage() {
  const user = await requireUser("/profile");
  return <ProfileView user={user} />;
}

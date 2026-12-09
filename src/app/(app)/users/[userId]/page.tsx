import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UserDetailView } from "@/features/users/components/user-detail-view";
import { usersService } from "@/features/users/services/users.service";
import { requireAdmin } from "@/lib/auth/guards";
import { readSession } from "@/lib/auth/session";
import { ApiError } from "@/lib/api/errors";
import type { User } from "@/types/domain";

type PageProps = { params: Promise<{ userId: string }> };

export const metadata: Metadata = {
  title: "Ficha de utilizador",
  description: "Detalhes, estado e acessos de um utilizador Toolshop.",
};

export default async function UserPage({ params }: PageProps) {
  const { userId } = await params;
  const current = await requireAdmin(`/users/${userId}`);
  const session = await readSession();
  if (!session) notFound();

  let user: User;
  try {
    user = await usersService.get(session.token, userId);
  } catch (error) {
    if (error instanceof ApiError && error.isNotFound) notFound();
    throw error;
  }

  return <UserDetailView user={user} isSelf={current.id === user.id} />;
}

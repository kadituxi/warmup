import type { Metadata } from "next";
import { UsersView } from "@/features/users/components/users-view";
import { usersService } from "@/features/users/services/users.service";
import { requireAdmin } from "@/lib/auth/guards";
import { readSession } from "@/lib/auth/session";
import type { PaginatedUsers } from "@/types/domain";

export const metadata: Metadata = {
  title: "Utilizadores",
  description: "Contas, funções e acessos da equipa Toolshop.",
};

export default async function UsersPage() {
  await requireAdmin("/users");

  let initial: PaginatedUsers | undefined;
  const session = await readSession();
  if (session) {
    try {
      initial = await usersService.list(session.token, 1);
    } catch {
      // The client view retries through the BFF and shows a proper error state.
    }
  }

  return <UsersView initial={initial} />;
}

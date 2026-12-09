import "server-only";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { isAdmin, type User } from "@/types/domain";

export async function requireUser(nextPath?: string): Promise<User> {
  const user = await getSessionUser();
  if (!user) {
    const target = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${target}`);
  }
  return user;
}

export async function requireAdmin(nextPath?: string): Promise<User> {
  const user = await requireUser(nextPath);
  if (!isAdmin(user)) {
    redirect("/dashboard?notice=forbidden");
  }
  return user;
}

export function canManageUsers(user: User | null): boolean {
  return isAdmin(user);
}

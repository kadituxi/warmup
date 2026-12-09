import { requireUser } from "@/lib/auth/guards";
import { AdminShell } from "@/components/layout/admin-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}

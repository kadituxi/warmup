import Box from "@mui/material/Box";
import { getSessionUser } from "@/lib/auth/session";
import { StoreFooter, StoreHeader } from "@/components/layout/store-shell";
import type { User } from "@/types/domain";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  let user: User | null = null;
  try {
    user = await getSessionUser();
  } catch {
    // The public catalogue must remain available even if session lookup fails.
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", bgcolor: "toolshop.canvas" }}>
      <StoreHeader user={user} />
      <Box component="main" id="main-content" sx={{ flex: 1 }}>
        {children}
      </Box>
      <StoreFooter />
    </Box>
  );
}

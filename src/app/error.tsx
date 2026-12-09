"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AppButton } from "@/components/ui/app-button";
import { BrandLockup } from "@/components/ui/brand";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        bgcolor: "toolshop.canvas",
        px: 3,
        py: 8,
      }}
    >
      <Box sx={{ maxWidth: 520, textAlign: "center" }} className="toolshop-rise">
        <Box sx={{ display: "flex", justifyContent: "center", mb: 5 }}>
          <BrandLockup />
        </Box>
        <Typography variant="overline" color="primary.main">
          Algo correu mal
        </Typography>
        <Typography variant="h1" component="h1" sx={{ mt: 1.5, fontSize: { xs: "2.5rem", md: "3.25rem" } }}>
          A oficina parou por um instante.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, lineHeight: 1.75 }}>
          Não foi possível concluir esta operação. Tente novamente — se o problema
          persistir, verifique a ligação ao serviço Toolshop.
        </Typography>
        {error.digest ? (
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ display: "block", mt: 2, fontFamily: "var(--font-mono), monospace" }}
          >
            Referência: {error.digest}
          </Typography>
        ) : null}
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center" sx={{ mt: 4 }}>
          <AppButton variant="contained" onClick={reset}>
            Tentar novamente
          </AppButton>
          <AppButton variant="outlined" onClick={() => router.push("/catalogue")}>
            Voltar ao catálogo
          </AppButton>
        </Stack>
      </Box>
    </Box>
  );
}

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AppLinkButton } from "@/components/ui/app-link";
import { BrandLockup } from "@/components/ui/brand";

export default function NotFound() {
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
          Erro 404
        </Typography>
        <Typography variant="h1" component="h1" sx={{ mt: 1.5, fontSize: { xs: "2.5rem", md: "3.25rem" } }}>
          Página fora do catálogo.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, lineHeight: 1.75 }}>
          O endereço que procura não existe, foi movido ou já não faz parte da consola.
          Volte ao catálogo para continuar a explorar.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center" sx={{ mt: 4 }}>
          <AppLinkButton href="/catalogue" variant="contained">
            Ir para o catálogo
          </AppLinkButton>
          <AppLinkButton href="/dashboard" variant="outlined">
            Abrir a consola
          </AppLinkButton>
        </Stack>
      </Box>
    </Box>
  );
}

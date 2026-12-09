import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Bricolage_Grotesque, JetBrains_Mono, Manrope } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { PaletteMode } from "@mui/material";
import { Providers } from "@/app/providers";
import { COLOR_MODE_COOKIE } from "@/lib/auth/constants";
import "@/app/globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Toolshop — Consola de operações",
    template: "%s · Toolshop",
  },
  description:
    "Consola de operações Toolshop para gerir o catálogo de produtos, as contas de utilizador e a montra pública.",
  applicationName: "Toolshop",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F0F3F8" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1015" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const mode: PaletteMode = cookieStore.get(COLOR_MODE_COOKIE)?.value === "dark" ? "dark" : "light";

  return (
    <html
      lang="pt-PT"
      className={`${manrope.variable} ${bricolage.variable} ${jetbrainsMono.variable}`}
      style={{ colorScheme: mode }}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Saltar para o conteúdo principal
        </a>
        <AppRouterCacheProvider options={{ key: "toolshop" }}>
          <Providers initialMode={mode}>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}

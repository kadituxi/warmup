import type { Metadata } from "next";
import { ProductWizard } from "@/features/products/components/product-wizard";
import { requireAdmin } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Novo produto",
  description: "Publicar uma nova entrada no catálogo Toolshop.",
};

export default async function NewProductPage() {
  await requireAdmin("/products/new");
  return <ProductWizard />;
}

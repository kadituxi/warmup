import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/features/products/components/product-detail-view";
import { productsService } from "@/features/products/services/products.service";
import { requireUser } from "@/lib/auth/guards";
import { ApiError } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/format";
import { isAdmin, type Product, type ProductSpec } from "@/types/domain";

type PageProps = { params: Promise<{ productId: string }> };

async function loadProduct(productId: string): Promise<Product> {
  try {
    return await productsService.get(productId);
  } catch (error) {
    if (error instanceof ApiError && error.isNotFound) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { productId } = await params;
  try {
    const product = await productsService.get(productId);
    return {
      title: product.name,
      description:
        product.description?.slice(0, 160) ??
        `${product.name} — ${formatCurrency(product.price)} no catálogo Toolshop.`,
    };
  } catch {
    return { title: "Produto" };
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { productId } = await params;
  const user = await requireUser(`/products/${productId}`);
  const product = await loadProduct(productId);
  const specs = await productsService.specs(productId).catch(() => [] as ProductSpec[]);

  return (
    <ProductDetailView
      product={product}
      specs={specs}
      admin={isAdmin(user)}
    />
  );
}

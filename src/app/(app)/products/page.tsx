import type { Metadata } from "next";
import { ProductsView } from "@/features/products/components/products-view";
import {
  flattenCategories,
  type FlatCategory,
} from "@/features/products/lib/categories";
import { productsService } from "@/features/products/services/products.service";
import { requireUser } from "@/lib/auth/guards";
import { isAdmin, type Brand, type PaginatedProducts } from "@/types/domain";

export const metadata: Metadata = {
  title: "Produtos",
  description: "Gerir o catálogo de produtos Toolshop.",
};

export default async function ProductsPage() {
  const user = await requireUser("/products");

  let initial: PaginatedProducts | undefined;
  let brands: Brand[] = [];
  let categories: FlatCategory[] = [];

  try {
    const [products, brandList, categoryTree] = await Promise.all([
      productsService.list({ page: 1 }),
      productsService.brands(),
      productsService.categories(),
    ]);
    initial = products;
    brands = brandList;
    categories = flattenCategories(categoryTree);
  } catch {
    // The client view retries through the BFF and shows a proper error state.
  }

  return (
    <ProductsView
      admin={isAdmin(user)}
      initial={initial}
      brands={brands}
      categories={categories}
    />
  );
}

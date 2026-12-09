import type { Metadata } from "next";
import { CatalogueView } from "@/features/catalogue/components/catalogue-view";
import { productsService } from "@/features/products/services/products.service";
import type { Brand, Category, PaginatedProducts } from "@/types/domain";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Explore ferramentas, equipamento e produtos de aluguer do catálogo Toolshop em tempo real.",
};

export default async function CataloguePage() {
  let initialData: PaginatedProducts | undefined;
  let brands: Brand[] | undefined;
  let categories: Category[] | undefined;

  try {
    const [products, brandList, categoryTree] = await Promise.all([
      productsService.list({ page: 1 }),
      productsService.brands(),
      productsService.categories(),
    ]);
    initialData = products;
    brands = brandList;
    categories = categoryTree;
  } catch {
    // The client view retries through the BFF and shows a proper error state.
  }

  return (
    <CatalogueView initialData={initialData} brands={brands} categories={categories} />
  );
}

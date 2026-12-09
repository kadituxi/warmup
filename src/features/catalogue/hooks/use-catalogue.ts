"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { PaginatedProducts } from "@/types/domain";
import { browserFetch } from "@/lib/api/browser";

export type CatalogueFilters = {
  search: string;
  brand: string;
  category: string;
  rental: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
};

export const emptyCatalogueFilters: CatalogueFilters = {
  search: "",
  brand: "",
  category: "",
  rental: "",
  sort: "",
  minPrice: "",
  maxPrice: "",
};

export function isDefaultFilters(filters: CatalogueFilters): boolean {
  return (
    !filters.search &&
    !filters.brand &&
    !filters.category &&
    !filters.rental &&
    !filters.sort &&
    !filters.minPrice &&
    !filters.maxPrice
  );
}

function betweenValue(filters: CatalogueFilters): string | undefined {
  const min = filters.minPrice.trim();
  const max = filters.maxPrice.trim();
  if (!min && !max) return undefined;
  if (!min || !max) return undefined;
  const minNumber = Number(min);
  const maxNumber = Number(max);
  if (!Number.isFinite(minNumber) || !Number.isFinite(maxNumber) || minNumber > maxNumber) {
    return undefined;
  }
  return `price,${minNumber},${maxNumber}`;
}

function searchPath(filters: CatalogueFilters, page: number): string {
  return `/api/products/search?q=${encodeURIComponent(filters.search.trim())}&page=${page}`;
}

function listPath(filters: CatalogueFilters, page: number): string {
  const search = new URLSearchParams();
  search.set("page", String(page));
  if (filters.brand) search.set("by_brand", filters.brand);
  if (filters.category) search.set("by_category", filters.category);
  if (filters.rental) search.set("is_rental", filters.rental);
  if (filters.sort) search.set("sort", filters.sort);
  const between = betweenValue(filters);
  if (between) search.set("between", between);
  return `/api/products?${search.toString()}`;
}

export function useCatalogue(filters: CatalogueFilters, initialData?: PaginatedProducts) {
  const searching = filters.search.trim().length > 0;
  const canUseInitial = Boolean(initialData) && isDefaultFilters(filters);

  return useInfiniteQuery({
    queryKey: ["catalogue", searching ? "search" : "list", filters],
    queryFn: ({ pageParam }) =>
      browserFetch<PaginatedProducts>(
        searching ? searchPath(filters, pageParam) : listPath(filters, pageParam),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.current_page < lastPage.last_page ? lastPage.current_page + 1 : undefined,
    initialData:
      canUseInitial && initialData
        ? { pages: [initialData], pageParams: [initialData.current_page] }
        : undefined,
    placeholderData: (previous) => previous,
    staleTime: 20_000,
  });
}

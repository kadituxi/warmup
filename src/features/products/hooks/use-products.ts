"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Brand,
  Category,
  PaginatedProducts,
  Product,
  ProductRequest,
  ProductSpec,
  ProductSpecName,
  SpecRequest,
} from "@/types/domain";
import { browserFetch } from "@/lib/api/browser";
import { queryKeys } from "@/lib/query/query-client";

export type ProductQueryParams = {
  page: number;
  by_brand?: string;
  by_category?: string;
  is_rental?: string;
  between?: string;
  sort?: string;
};

function productListPath(params: ProductQueryParams): string {
  const search = new URLSearchParams();
  search.set("page", String(params.page));
  if (params.by_brand) search.set("by_brand", params.by_brand);
  if (params.by_category) search.set("by_category", params.by_category);
  if (params.is_rental) search.set("is_rental", params.is_rental);
  if (params.between) search.set("between", params.between);
  if (params.sort) search.set("sort", params.sort);
  return `/api/products?${search.toString()}`;
}

export function useProducts(
  params: ProductQueryParams,
  initialData?: PaginatedProducts,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => browserFetch<PaginatedProducts>(productListPath(params)),
    initialData: params.page === 1 ? initialData : undefined,
    placeholderData: (previous) => previous,
    enabled,
  });
}

export function useProductSearch(query: string, page: number, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.products.search(query, page),
    queryFn: () =>
      browserFetch<PaginatedProducts>(
        `/api/products/search?q=${encodeURIComponent(query)}&page=${page}`,
      ),
    enabled: enabled && query.trim().length > 0,
    placeholderData: (previous) => previous,
  });
}

export type ReferenceData = {
  brands: Brand[];
  categories: Category[];
  images: { id: string; file_name: string; title?: string | null; by_name?: string | null }[];
  specNames: ProductSpecName[];
};

export function useReferenceData() {
  return useQuery({
    queryKey: ["reference"] as const,
    queryFn: () => browserFetch<ReferenceData>("/api/reference"),
    staleTime: 5 * 60_000,
  });
}

type ListSnapshot = [readonly unknown[], PaginatedProducts | undefined];

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      patch,
    }: {
      productId: string;
      patch: Partial<ProductRequest>;
    }) =>
      browserFetch<void>(`/api/products/${encodeURIComponent(productId)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onMutate: async ({ productId, patch }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.products.all });
      const snapshots = queryClient.getQueriesData<PaginatedProducts>({
        queryKey: queryKeys.products.all,
      }) as ListSnapshot[];

      for (const [key, value] of snapshots) {
        if (!value || !Array.isArray(value.data)) continue;
        queryClient.setQueryData<PaginatedProducts>(key, {
          ...value,
          data: value.data.map((product) =>
            product.id === productId ? { ...product, ...patch } : product,
          ),
        });
      }

      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      for (const [key, value] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, value);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ["reference"] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) =>
      browserFetch<void>(`/api/products/${encodeURIComponent(productId)}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductRequest) =>
      browserFetch<Product>("/api/products", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useProductSpecs(productId: string, initialData?: ProductSpec[]) {
  return useQuery({
    queryKey: queryKeys.products.specs(productId),
    queryFn: () => browserFetch<ProductSpec[]>(`/api/products/${encodeURIComponent(productId)}/specs`),
    enabled: Boolean(productId),
    initialData,
  });
}

export function useAddSpec(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SpecRequest) =>
      browserFetch<ProductSpec>(`/api/products/${encodeURIComponent(productId)}/specs`, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.specs(productId) });
    },
  });
}

export function useUpdateSpec(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ specId, patch }: { specId: string; patch: Partial<SpecRequest> }) =>
      browserFetch<void>(
        `/api/products/${encodeURIComponent(productId)}/specs/${encodeURIComponent(specId)}`,
        { method: "PUT", body: JSON.stringify(patch) },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.specs(productId) });
    },
  });
}

export function useDeleteSpec(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (specId: string) =>
      browserFetch<void>(
        `/api/products/${encodeURIComponent(productId)}/specs/${encodeURIComponent(specId)}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.specs(productId) });
    },
  });
}

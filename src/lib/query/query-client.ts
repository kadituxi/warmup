import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/lib/api/errors";

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
          return failureCount < 2;
        },
      },
      mutations: { retry: 0 },
    },
  });
}

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params: Record<string, unknown>) => ["products", "list", params] as const,
    search: (query: string, page: number) => ["products", "search", query, page] as const,
    detail: (id: string) => ["products", "detail", id] as const,
    related: (id: string) => ["products", "related", id] as const,
    specs: (id: string) => ["products", id, "specs"] as const,
    brands: ["products", "brands"] as const,
    categories: ["products", "categories"] as const,
    images: ["products", "images"] as const,
    specNames: ["products", "spec-names"] as const,
  },
  users: {
    all: ["users"] as const,
    list: (page: number) => ["users", "list", page] as const,
    search: (query: string, page: number) => ["users", "search", query, page] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },
};

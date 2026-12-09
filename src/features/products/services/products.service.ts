import "server-only";
import { apiFetch, parseResponse, toQueryString } from "@/lib/api/client";
import { productImageUrl } from "@/lib/product-image";
import {
  brandSchema,
  categorySchema,
  paginatedProductsSchema,
  productSchema,
  productSpecNameSchema,
  productSpecSchema,
  type Brand,
  type Category,
  type PaginatedProducts,
  type Product,
  type ProductRequest,
  type ProductSpec,
  type ProductSpecName,
  type SpecRequest,
} from "@/types/domain";
import { z } from "zod";

export type ProductListParams = {
  page?: number;
  by_brand?: string;
  by_category?: string;
  is_rental?: string;
  between?: string;
  sort?: string;
};

export type ProductSort = "name,asc" | "name,desc" | "price,asc" | "price,desc";

export const PRODUCTS_PAGE_SIZE = 9;
export const USERS_PAGE_SIZE = 15;

export { productImageUrl };

export const productsService = {
  async list(params: ProductListParams = {}): Promise<PaginatedProducts> {
    const payload = await apiFetch<unknown>(
      `/products${toQueryString({
        page: params.page,
        by_brand: params.by_brand,
        by_category: params.by_category,
        is_rental: params.is_rental,
        between: params.between,
        sort: params.sort,
      })}`,
    );
    return parseResponse(paginatedProductsSchema, payload, "product list");
  },

  async search(query: string, page = 1): Promise<PaginatedProducts> {
    const payload = await apiFetch<unknown>(
      `/products/search${toQueryString({ q: query, page })}`,
    );
    return parseResponse(paginatedProductsSchema, payload, "product search");
  },

  async get(productId: string): Promise<Product> {
    const payload = await apiFetch<unknown>(`/products/${encodeURIComponent(productId)}`);
    return parseResponse(productSchema, payload, "product");
  },

  async related(productId: string): Promise<Product[]> {
    const payload = await apiFetch<unknown>(
      `/products/${encodeURIComponent(productId)}/related`,
    );
    return parseResponse(z.array(productSchema), payload, "related products");
  },

  async create(token: string, input: ProductRequest): Promise<Product> {
    const payload = await apiFetch<unknown>("/products", {
      method: "POST",
      body: input,
      token,
    });
    return parseResponse(productSchema, payload, "product creation");
  },

  async update(token: string, productId: string, input: Partial<ProductRequest>): Promise<void> {
    await apiFetch<void>(`/products/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      body: input,
      token,
    });
  },

  async replace(token: string, productId: string, input: ProductRequest): Promise<void> {
    await apiFetch<void>(`/products/${encodeURIComponent(productId)}`, {
      method: "PUT",
      body: input,
      token,
    });
  },

  async remove(token: string, productId: string): Promise<void> {
    await apiFetch<void>(`/products/${encodeURIComponent(productId)}`, {
      method: "DELETE",
      token,
    });
  },

  async specs(productId: string): Promise<ProductSpec[]> {
    const payload = await apiFetch<unknown>(
      `/products/${encodeURIComponent(productId)}/specs`,
    );
    return parseResponse(z.array(productSpecSchema), payload, "product specifications");
  },

  async addSpec(token: string, productId: string, input: SpecRequest): Promise<ProductSpec> {
    const payload = await apiFetch<unknown>(
      `/products/${encodeURIComponent(productId)}/specs`,
      { method: "POST", body: input, token },
    );
    return parseResponse(productSpecSchema, payload, "specification creation");
  },

  async updateSpec(
    token: string,
    productId: string,
    specId: string,
    input: Partial<SpecRequest>,
  ): Promise<void> {
    await apiFetch<void>(
      `/products/${encodeURIComponent(productId)}/specs/${encodeURIComponent(specId)}`,
      { method: "PUT", body: input, token },
    );
  },

  async removeSpec(token: string, productId: string, specId: string): Promise<void> {
    await apiFetch<void>(
      `/products/${encodeURIComponent(productId)}/specs/${encodeURIComponent(specId)}`,
      { method: "DELETE", token },
    );
  },

  async brands(): Promise<Brand[]> {
    const payload = await apiFetch<unknown>("/brands", { revalidate: 300 });
    return parseResponse(z.array(brandSchema), payload, "brand list");
  },

  async categories(): Promise<Category[]> {
    const payload = await apiFetch<unknown>("/categories/tree", { revalidate: 300 });
    return parseResponse(z.array(categorySchema), payload, "category tree");
  },

  async images() {
    const payload = await apiFetch<unknown>("/images", { revalidate: 300 });
    return parseResponse(
      z.array(
        z.object({
          id: z.string(),
          file_name: z.string(),
          title: z.string().nullable().optional(),
          by_name: z.string().nullable().optional(),
          source_name: z.string().nullable().optional(),
        }),
      ),
      payload,
      "image list",
    );
  },

  async specNames(): Promise<ProductSpecName[]> {
    const payload = await apiFetch<unknown>("/product-specs/names", { revalidate: 300 });
    return parseResponse(z.array(productSpecNameSchema), payload, "specification names");
  },

  /**
   * Fetches every page for aggregate dashboard views. The public API fixes the
   * page size at 9, so this is deliberately bounded.
   */
  async allWithMeta(maxPages = 8): Promise<{ data: Product[]; total: number; complete: boolean }> {
    const first = await this.list({ page: 1 });
    const pages = Math.min(first.last_page, maxPages);
    if (pages <= 1) {
      return { data: first.data, total: first.total, complete: first.last_page <= maxPages };
    }
    const rest = await Promise.all(
      Array.from({ length: pages - 1 }, (_, index) => this.list({ page: index + 2 })),
    );
    return {
      data: [...first.data, ...rest.flatMap((page) => page.data)],
      total: first.total,
      complete: first.last_page <= maxPages,
    };
  },

  async all(maxPages = 8): Promise<Product[]> {
    return (await this.allWithMeta(maxPages)).data;
  },
};

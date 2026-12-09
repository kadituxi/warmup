import { z } from "zod";

/**
 * Runtime schemas for the Toolshop API v5 contract.
 *
 * The published OpenAPI document is the source of truth, but a few fields
 * returned by the live API are missing from it (notably `role` and `enabled`
 * on users). Those are modelled explicitly here and documented in
 * docs/api-notes.md.
 */

export const brandSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
});

export type Brand = z.infer<typeof brandSchema>;

export type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id?: string | null;
  sub_categories?: Category[];
};

export const categorySchema: z.ZodType<Category> = z.lazy(() =>
  z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    parent_id: z.string().nullable().optional(),
    sub_categories: z.array(categorySchema).optional(),
  }),
);

export const productImageSchema = z.object({
  id: z.string(),
  by_name: z.string().nullable().optional(),
  by_url: z.string().nullable().optional(),
  source_name: z.string().nullable().optional(),
  source_url: z.string().nullable().optional(),
  file_name: z.string(),
  title: z.string().nullable().optional(),
});

export type ProductImage = z.infer<typeof productImageSchema>;

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  price: z.coerce.number(),
  is_location_offer: z.boolean().nullable().optional(),
  is_rental: z.boolean().nullable().optional(),
  in_stock: z.boolean().nullable().optional(),
  co2_rating: z.string().nullable().optional(),
  is_eco_friendly: z.boolean().nullable().optional(),
  brand: brandSchema.nullable().optional(),
  category: categorySchema.nullable().optional(),
  product_image: productImageSchema.nullable().optional(),
});

export type Product = z.infer<typeof productSchema>;

export const paginationMetaSchema = z.object({
  current_page: z.number(),
  from: z.number().nullable().optional(),
  last_page: z.number(),
  per_page: z.number(),
  to: z.number().nullable().optional(),
  total: z.number(),
});

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export function paginatedSchema<T extends z.ZodTypeAny>(item: T) {
  return paginationMetaSchema.extend({ data: z.array(item) });
}

export const paginatedProductsSchema = paginatedSchema(productSchema);
export type PaginatedProducts = z.infer<typeof paginatedProductsSchema>;

export const productSpecSchema = z.object({
  id: z.string(),
  product_id: z.string(),
  spec_name: z.string(),
  spec_value: z.string(),
  spec_unit: z.string().nullable().optional(),
});

export type ProductSpec = z.infer<typeof productSpecSchema>;

export const productSpecNameSchema = z.object({
  name: z.string(),
  values: z.array(z.string()),
  unit: z.string().nullable().optional(),
});

export type ProductSpecName = z.infer<typeof productSpecNameSchema>;

export const addressSchema = z.object({
  street: z.string().nullable().optional(),
  house_number: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
});

export type Address = z.infer<typeof addressSchema>;

export const userSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  phone: z.string().nullable().optional(),
  dob: z.string().nullable().optional(),
  address: addressSchema.nullable().optional(),
  provider: z.string().nullable().optional(),
  totp_enabled: z.boolean().optional(),
  enabled: z.boolean().optional(),
  failed_login_attempts: z.number().nullable().optional(),
  created_at: z.string().optional(),
  role: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;

export const paginatedUsersSchema = paginatedSchema(userSchema);
export type PaginatedUsers = z.infer<typeof paginatedUsersSchema>;

export const loginResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
  expires_in: z.number().positive(),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const refreshResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().positive().optional(),
  token_type: z.string().optional(),
});

export const productRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  category_id: z.string().min(1),
  brand_id: z.string().min(1),
  product_image_id: z.string().min(1),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  co2_rating: z.string().optional(),
});

export type ProductRequest = z.infer<typeof productRequestSchema>;

export const specRequestSchema = z.object({
  spec_name: z.string().min(1),
  spec_value: z.string().min(1),
  spec_unit: z.string().nullable().optional(),
});

export type SpecRequest = z.infer<typeof specRequestSchema>;

export function isAdmin(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "admin";
}

export function fullName(user: Pick<User, "first_name" | "last_name">): string {
  return `${user.first_name} ${user.last_name}`.trim();
}

export const PRODUCT_IMAGE_BASE_URL =
  process.env.NEXT_PUBLIC_PRODUCT_IMAGE_HOST ??
  "https://practicesoftwaretesting.com/assets/img/products";

/** Builds the public URL for a product image file name from the API. */
export function productImageUrl(fileName?: string | null): string | null {
  if (!fileName) return null;
  return `${PRODUCT_IMAGE_BASE_URL}/${encodeURIComponent(fileName)}`;
}

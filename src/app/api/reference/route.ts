import { productsService } from "@/features/products/services/products.service";
import { apiErrorResponse } from "@/lib/api/client";

export async function GET() {
  try {
    const [brands, categories, images, specNames] = await Promise.all([
      productsService.brands(),
      productsService.categories(),
      productsService.images(),
      productsService.specNames(),
    ]);
    return Response.json({ brands, categories, images, specNames });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

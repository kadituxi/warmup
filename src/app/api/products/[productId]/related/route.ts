import { productsService } from "@/features/products/services/products.service";
import { apiErrorResponse } from "@/lib/api/client";

type Context = { params: Promise<{ productId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { productId } = await params;
    const related = await productsService.related(productId);
    return Response.json(related);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

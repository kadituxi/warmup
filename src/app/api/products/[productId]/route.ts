import { productsService } from "@/features/products/services/products.service";
import { apiErrorResponse } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/validation/zod";
import { productRequestSchema } from "@/types/domain";

const patchSchema = productRequestSchema.partial();

type Context = { params: Promise<{ productId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { productId } = await params;
    const product = await productsService.get(productId);
    return Response.json(product);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const { productId } = await params;
    const input = await parseJsonBody(request, patchSchema);
    if (Object.keys(input).length === 0) {
      throw new ApiError(422, "Indique pelo menos um campo para atualizar.");
    }
    await productsService.update(session.token, productId, input);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const { productId } = await params;
    await productsService.remove(session.token, productId);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

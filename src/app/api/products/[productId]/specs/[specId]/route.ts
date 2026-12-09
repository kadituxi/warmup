import { productsService } from "@/features/products/services/products.service";
import { apiErrorResponse } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/validation/zod";
import { specRequestSchema } from "@/types/domain";

const updateSchema = specRequestSchema.partial();

type Context = { params: Promise<{ productId: string; specId: string }> };

export async function PUT(request: Request, { params }: Context) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const { productId, specId } = await params;
    const input = await parseJsonBody(request, updateSchema);
    if (Object.keys(input).length === 0) {
      throw new ApiError(422, "Indique pelo menos um campo para atualizar.");
    }
    await productsService.updateSpec(session.token, productId, specId, input);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const { productId, specId } = await params;
    await productsService.removeSpec(session.token, productId, specId);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

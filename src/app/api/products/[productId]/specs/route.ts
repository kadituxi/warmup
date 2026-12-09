import { productsService } from "@/features/products/services/products.service";
import { apiErrorResponse } from "@/lib/api/client";
import { requireApiSession } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/validation/zod";
import { specRequestSchema } from "@/types/domain";

type Context = { params: Promise<{ productId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { productId } = await params;
    const specs = await productsService.specs(productId);
    return Response.json(specs);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const { productId } = await params;
    const input = await parseJsonBody(request, specRequestSchema);
    const spec = await productsService.addSpec(session.token, productId, input);
    return Response.json(spec, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

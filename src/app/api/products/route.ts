import { z } from "zod";
import { productsService } from "@/features/products/services/products.service";
import { apiErrorResponse } from "@/lib/api/client";
import { parseJsonBody } from "@/lib/validation/zod";
import { requireApiSession } from "@/lib/auth/session";
import { productRequestSchema } from "@/types/domain";

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  by_brand: z.string().min(1).optional(),
  by_category: z.string().min(1).optional(),
  is_rental: z.enum(["true", "false"]).optional(),
  between: z
    .string()
    .regex(/^price,\d+(\.\d+)?,\d+(\.\d+)?$/, "Use o formato price,min,max.")
    .optional(),
  sort: z.enum(["name,asc", "name,desc", "price,asc", "price,desc"]).optional(),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = listQuerySchema.safeParse(Object.fromEntries(url.searchParams));
    if (!parsed.success) {
      return Response.json(
        { message: "Filtros de produtos inválidos.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    const products = await productsService.list(parsed.data);
    return Response.json(products);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const input = await parseJsonBody(request, productRequestSchema);
    const product = await productsService.create(session.token, input);
    return Response.json(product, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

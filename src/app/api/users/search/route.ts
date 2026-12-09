import { z } from "zod";
import { usersService } from "@/features/users/services/users.service";
import { apiErrorResponse } from "@/lib/api/client";
import { requireApiSession } from "@/lib/auth/session";

const querySchema = z.object({
  q: z.string().trim().min(1, "Introduza um termo de pesquisa."),
  page: z.coerce.number().int().min(1).optional(),
});

export async function GET(request: Request) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const url = new URL(request.url);
    const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
    if (!parsed.success) {
      return Response.json(
        { message: "Introduza um termo de pesquisa.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    const users = await usersService.search(session.token, parsed.data.q, parsed.data.page ?? 1);
    return Response.json(users);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

import { usersService } from "@/features/users/services/users.service";
import { adminUserUpdateSchema } from "@/features/users/schemas/user.schema";
import { apiErrorResponse } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/validation/zod";

type Context = { params: Promise<{ userId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const { userId } = await params;
    const user = await usersService.get(session.token, userId);
    return Response.json(user);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { session, user: currentUser } = await requireApiSession({ admin: true });
    const { userId } = await params;
    const input = await parseJsonBody(request, adminUserUpdateSchema);
    if (Object.keys(input).length === 0) {
      throw new ApiError(422, "Indique pelo menos um campo para atualizar.");
    }
    if (userId === currentUser.id && input.enabled === false) {
      throw new ApiError(409, "Não pode desativar a sua própria conta.");
    }
    await usersService.update(session.token, userId, input);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { session, user: currentUser } = await requireApiSession({ admin: true });
    const { userId } = await params;
    if (userId === currentUser.id) {
      throw new ApiError(409, "Não pode eliminar a sua própria conta.");
    }
    await usersService.remove(session.token, userId);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

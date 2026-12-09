import { usersService } from "@/features/users/services/users.service";
import { adminUserCreateSchema } from "@/features/users/schemas/user.schema";
import { apiErrorResponse } from "@/lib/api/client";
import { requireApiSession } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/validation/zod";
import { z } from "zod";

const pageSchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
});

export async function GET(request: Request) {
  try {
    const { session } = await requireApiSession({ admin: true });
    const url = new URL(request.url);
    const parsed = pageSchema.safeParse(Object.fromEntries(url.searchParams));
    const page = parsed.success ? (parsed.data.page ?? 1) : 1;
    const users = await usersService.list(session.token, page);
    return Response.json(users);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiSession({ admin: true });
    const input = await parseJsonBody(request, adminUserCreateSchema);
    const user = await usersService.create({
      first_name: input.first_name,
      last_name: input.last_name,
      email: input.email,
      password: input.password,
      phone: input.phone || undefined,
      dob: input.dob || undefined,
      address: input.address,
    });
    return Response.json(user, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

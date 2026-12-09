import { getSessionUser } from "@/lib/auth/session";
import { apiErrorResponse } from "@/lib/api/client";

export async function GET() {
  try {
    const user = await getSessionUser();
    return Response.json({ user });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

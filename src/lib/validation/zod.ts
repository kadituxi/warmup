import type { z } from "zod";
import { ApiError } from "@/lib/api/errors";

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const output: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!output[key]) output[key] = issue.message;
  }
  return output;
}

export async function parseJsonBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    throw new ApiError(400, "O corpo do pedido não é JSON válido.");
  }
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(422, "Reveja os campos assinalados.", {
      fieldErrors: zodFieldErrors(result.error),
    });
  }
  return result.data;
}

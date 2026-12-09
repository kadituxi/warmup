import { ApiError, normaliseApiError } from "@/lib/api/errors";

/**
 * Same-origin fetch used by client components and TanStack Query hooks. It
 * talks to our BFF route handlers, never directly to the external API, so the
 * bearer token stays in an httpOnly cookie.
 */
export async function browserFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(503, "Não foi possível contactar o servidor. Verifique a sua ligação.");
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) throw normaliseApiError(response.status, payload);
  return payload as T;
}

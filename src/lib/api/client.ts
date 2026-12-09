import "server-only";
import type { z } from "zod";
import { ApiError, normaliseApiError } from "@/lib/api/errors";

const DEFAULT_API_URL = "https://api.practicesoftwaretesting.com";

export const API_BASE_URL = (process.env.TOOLSHOP_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");

type QueryValue = string | number | boolean | null | undefined;

export function toQueryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
  revalidate?: number;
  cache?: RequestCache;
};

function parseJson(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

/**
 * Low-level fetch client. Only imported by server-side services, route
 * handlers and server actions so the bearer token never reaches the browser.
 */
export async function apiFetch<T>(
  path: string,
  { method = "GET", body, token, signal, revalidate, cache }: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(20_000),
      cache: cache ?? (revalidate !== undefined ? undefined : "no-store"),
      next: revalidate !== undefined ? { revalidate } : undefined,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(503, "Não foi possível contactar o serviço Toolshop. Verifique a sua ligação.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const payload = parseJson(text);

  if (!response.ok) {
    throw normaliseApiError(response.status, payload);
  }

  return payload as T;
}

export function parseResponse<T>(schema: z.ZodType<T>, payload: unknown, context: string): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    if (process.env.NODE_ENV !== "production") {
      console.error(`[api] Unexpected ${context} response`, result.error.flatten());
    }
    throw new ApiError(502, "O serviço Toolshop devolveu uma resposta inesperada.");
  }
  return result.data;
}

export function apiErrorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(
      { message: error.message, fieldErrors: error.fieldErrors },
      { status: error.status },
    );
  }
  console.error("[api] Unhandled route error", error);
  return Response.json({ message: "Algo correu mal. Tente novamente." }, { status: 500 });
}

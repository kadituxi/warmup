import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { authService } from "@/features/auth/services/auth.service";
import { isAdmin, type User } from "@/types/domain";
import { ApiError } from "@/lib/api/errors";
import {
  SESSION_COOKIE,
  SESSION_COOKIE_MAX_AGE,
  SESSION_EXPIRES_COOKIE,
  TOKEN_REFRESH_WINDOW_MS,
} from "@/lib/auth/constants";

export type Session = {
  token: string;
  expiresAt: number;
};

function expiryFromNow(expiresInSeconds: number): number {
  return Date.now() + Math.max(expiresInSeconds - 10, 30) * 1000;
}

export async function readSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const expiresAt = Number(store.get(SESSION_EXPIRES_COOKIE)?.value ?? 0);
  if (!token || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
  return { token, expiresAt };
}

export async function writeSession(token: string, expiresInSeconds: number): Promise<void> {
  const store = await cookies();
  const expiresAt = expiryFromNow(expiresInSeconds);
  const secure = process.env.NODE_ENV === "production";
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
  store.set(SESSION_EXPIRES_COOKIE, String(expiresAt), {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(SESSION_EXPIRES_COOKIE);
}

export function shouldRefresh(session: Session | null): boolean {
  return Boolean(session && session.expiresAt - Date.now() < TOKEN_REFRESH_WINDOW_MS);
}

/**
 * Resolves the current user from the API. Cached per request so a page can
 * perform several authorisation checks without extra network calls.
 */
export const getSessionUser = cache(async (): Promise<User | null> => {
  const session = await readSession();
  if (!session) return null;
  try {
    return await authService.me(session.token);
  } catch (error) {
    if (error instanceof ApiError && (error.isUnauthorized || error.isForbidden)) {
      return null;
    }
    throw error;
  }
});

export async function requireApiSession(options?: { admin?: boolean }): Promise<{
  session: Session;
  user: User;
}> {
  const session = await readSession();
  if (!session) {
    throw new ApiError(401, "A sua sessão expirou. Inicie sessão novamente.");
  }
  const user = await getSessionUser();
  if (!user) {
    throw new ApiError(401, "A sua sessão expirou. Inicie sessão novamente.");
  }
  if (options?.admin && !isAdmin(user)) {
    throw new ApiError(403, "É necessário acesso de administrador para esta ação.");
  }
  return { session, user };
}

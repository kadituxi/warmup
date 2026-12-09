import { NextResponse, type NextRequest } from "next/server";
import {
  isProtectedPath,
  SESSION_COOKIE,
  SESSION_COOKIE_MAX_AGE,
  SESSION_EXPIRES_COOKIE,
  TOKEN_REFRESH_WINDOW_MS,
} from "@/lib/auth/constants";

const API_URL = (process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com").replace(
  /\/$/,
  "",
);

function clearSessionCookies(response: NextResponse) {
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(SESSION_EXPIRES_COOKIE);
}

function setSessionCookies(response: NextResponse, token: string, expiresIn: number) {
  const expiresAt = Date.now() + Math.max(expiresIn - 10, 30) * 1000;
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
  response.cookies.set(SESSION_EXPIRES_COOKIE, String(expiresAt), {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
}

/**
 * Next.js 16 Proxy. The API issues 5-minute bearer tokens with no refresh
 * token, so the only safe way to keep a server-side session alive is to
 * rotate the token with `/users/refresh` before it expires. This keeps the
 * token in an httpOnly cookie and never exposes it to client JavaScript.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const expiresAt = Number(request.cookies.get(SESSION_EXPIRES_COOKIE)?.value ?? 0);

  if (!token) return NextResponse.next();
  if (expiresAt - Date.now() > TOKEN_REFRESH_WINDOW_MS) return NextResponse.next();

  const isApi = request.nextUrl.pathname.startsWith("/api");

  try {
    const response = await fetch(`${API_URL}/users/refresh`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (response.status === 401 || response.status === 403) {
      if (isApi) {
        const unauthorised = NextResponse.json(
          { message: "A sua sessão expirou. Inicie sessão novamente." },
          { status: 401 },
        );
        clearSessionCookies(unauthorised);
        return unauthorised;
      }
      if (isProtectedPath(request.nextUrl.pathname)) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
        const redirectResponse = NextResponse.redirect(loginUrl);
        clearSessionCookies(redirectResponse);
        return redirectResponse;
      }
      const passthrough = NextResponse.next();
      clearSessionCookies(passthrough);
      return passthrough;
    }

    if (!response.ok) return NextResponse.next();

    const payload = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!payload.access_token) return NextResponse.next();

    const refreshed = NextResponse.next();
    setSessionCookies(refreshed, payload.access_token, payload.expires_in ?? 300);
    return refreshed;
  } catch {
    // Network failure: let the request continue. The page/route will surface a
    // service error rather than silently destroying a possibly valid session.
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|woff2?)$).*)",
  ],
};

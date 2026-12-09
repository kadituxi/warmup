export const SESSION_COOKIE = "toolshop_session";
export const SESSION_EXPIRES_COOKIE = "toolshop_session_exp";
export const COLOR_MODE_COOKIE = "toolshop_mode";

/** Refresh a little before the API's 5-minute token actually expires. */
export const TOKEN_REFRESH_WINDOW_MS = 60_000;

export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export const PROTECTED_PATH_PREFIXES = ["/dashboard", "/products", "/users", "/profile"];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

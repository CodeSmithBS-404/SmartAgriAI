export const INACTIVITY_LIMIT_MS = 15 * 60 * 1000; // 15 minutes
export const INACTIVITY_WARNING_MS = 60 * 1000; // Warn 60 seconds before logout

export const PUBLIC_AUTH_PREFIXES = [
  "/login",
  "/signup",
  "/auth",
  "/forgot-password",
] as const;

export function isPublicAuthPath(pathname?: string | null): boolean {
  if (!pathname) return false;
  return PUBLIC_AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

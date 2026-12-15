export const INACTIVITY_LIMIT_MS = 2 * 60 * 60 * 1000; // 2 hours standard idle timeout
export const INACTIVITY_WARNING_MS = 60 * 1000; // Warn 60 seconds before expiry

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

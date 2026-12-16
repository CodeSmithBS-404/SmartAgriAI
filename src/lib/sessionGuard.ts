import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { NextRequest, NextResponse } from "next/server";
import {
  BROWSER_SESSION_COOKIE,
  DEVICE_ID_COOKIE,
  isLoginAgeExceeded,
  LOGIN_AT_COOKIE,
  REMEMBER_COOKIE,
  SESSION_META_COOKIE,
  SESSION_MODE_COOKIE,
  SESSION_VER_COOKIE,
} from "@/lib/session-activity";

export type SessionFailureReason =
  | "unauthenticated"
  | "signed_out_remotely"
  | "browser_closed"
  | "session_expired";

export interface CookieReader {
  get(name: string): { value: string } | undefined;
}

export function isRequestHttps(request: NextRequest): boolean {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export function isAuthCookieName(name: string): boolean {
  const lower = name.toLowerCase();
  if (lower === "smartagri_theme") {
    return false;
  }
  return (
    lower.startsWith("sb-") ||
    lower.includes("supabase") ||
    name === SESSION_VER_COOKIE ||
    name === DEVICE_ID_COOKIE ||
    name === LOGIN_AT_COOKIE ||
    name === REMEMBER_COOKIE ||
    name === BROWSER_SESSION_COOKIE ||
    name === SESSION_MODE_COOKIE ||
    name === SESSION_META_COOKIE
  );
}

const KNOWN_SESSION_COOKIES = [
  SESSION_VER_COOKIE,
  DEVICE_ID_COOKIE,
  LOGIN_AT_COOKIE,
  REMEMBER_COOKIE,
  BROWSER_SESSION_COOKIE,
  SESSION_MODE_COOKIE,
  SESSION_META_COOKIE,
];

export function clearAllAuthCookies(
  response: NextResponse,
  cookieNames: string[],
  isHttps: boolean
): NextResponse {
  const seen = new Set<string>();
  for (const name of [...cookieNames, ...KNOWN_SESSION_COOKIES]) {
    if (seen.has(name) || !isAuthCookieName(name)) continue;
    seen.add(name);
    response.cookies.set(name, "", {
      path: "/",
      maxAge: 0,
      expires: new Date(0),
      sameSite: "lax",
      secure: isHttps,
    });
  }
  return response;
}

export function getUserSessionVersion(user: User): number {
  const raw = Number(
    (user.user_metadata as Record<string, unknown> | undefined)?.session_version ??
      1
  );
  return Number.isFinite(raw) && raw >= 1 ? raw : 1;
}

export type ServerSessionResult =
  | {
      valid: true;
      user: User;
      sessionVersion: number;
    }
  | {
      valid: false;
      reason: SessionFailureReason;
      user?: User;
    };

/**
 * Shared server-side session verification used by src/proxy.ts,
 * GET /api/auth/session-check, and src/app/page.tsx so edge middleware
 * and client polling never disagree.
 */
export async function verifyServerSession(
  supabase: SupabaseClient,
  cookieStore: CookieReader
): Promise<ServerSessionResult> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { valid: false, reason: "unauthenticated" };
  }

  const serverVersion = getUserSessionVersion(user);
  const cookieVersionRaw = cookieStore.get(SESSION_VER_COOKIE)?.value;
  if (cookieVersionRaw !== undefined && cookieVersionRaw !== "") {
    const cookieVer = Number(cookieVersionRaw);
    if (Number.isFinite(cookieVer) && cookieVer < serverVersion) {
      return { valid: false, reason: "signed_out_remotely", user };
    }
  }

  const rememberVal = cookieStore.get(REMEMBER_COOKIE)?.value;
  const hasBrowserSession = Boolean(
    cookieStore.get(BROWSER_SESSION_COOKIE)?.value
  );
  if (rememberVal === "0" && !hasBrowserSession) {
    return { valid: false, reason: "browser_closed", user };
  }

  const loginAtRaw = cookieStore.get(LOGIN_AT_COOKIE)?.value;
  if (loginAtRaw) {
    let decoded = loginAtRaw;
    try {
      decoded = decodeURIComponent(loginAtRaw);
    } catch {
      decoded = loginAtRaw;
    }
    const rememberMe = rememberVal === "1";
    if (isLoginAgeExceeded(decoded, rememberMe)) {
      return { valid: false, reason: "session_expired", user };
    }
  }

  return { valid: true, user, sessionVersion: serverVersion };
}

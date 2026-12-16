import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_AUTH,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/apiSecurity";
import {
  BROWSER_SESSION_COOKIE,
  DEVICE_ID_COOKIE,
  EXTENDED_MAX_AGE_MS,
  LOGIN_AT_COOKIE,
  REMEMBER_COOKIE,
  SESSION_MODE_COOKIE,
  SESSION_VER_COOKIE,
} from "@/lib/session-activity";
import { getUserSessionVersion, isRequestHttps } from "@/lib/sessionGuard";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSafeUUID } from "@/lib/uuid";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface CapturedCookie {
  name: string;
  value: string;
  options?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const rl = checkRateLimit(`auth:init:${getClientIp(request)}`, RATE_LIMIT_AUTH);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase not configured" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  let rememberMe = false;
  let accessToken = "";
  let refreshToken = "";
  try {
    const body = (await request.json().catch(() => ({}))) as {
      rememberMe?: boolean;
      accessToken?: string;
      refreshToken?: string;
    };
    rememberMe = Boolean(body?.rememberMe);
    accessToken =
      typeof body?.accessToken === "string" ? body.accessToken.trim() : "";
    refreshToken =
      typeof body?.refreshToken === "string" ? body.refreshToken.trim() : "";
  } catch {
    // Default false
  }

  const isHttps = isRequestHttps(request);
  const { url, publishableKey } = getSupabaseEnv();
  const capturedCookies: CapturedCookie[] = [];

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach((c) => {
          capturedCookies.push({
            name: c.name,
            value: c.value,
            options: c.options as Record<string, unknown> | undefined,
          });
        });
      },
    },
  });

  if (accessToken && refreshToken) {
    await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const maxAge7Days = Math.floor(EXTENDED_MAX_AGE_MS / 1000);
  const currentVersion = getUserSessionVersion(user);
  const deviceId = createSafeUUID();
  const loginAt = Date.now();

  const response = NextResponse.json(
    {
      ok: true,
      sessionVersion: currentVersion,
      deviceId,
      loginAt,
      rememberMe,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );

  for (const cookie of capturedCookies) {
    const opts: Record<string, unknown> = { ...(cookie.options ?? {}) };
    if (!rememberMe) {
      delete opts.maxAge;
      delete opts.expires;
    } else if (typeof opts.maxAge !== "number") {
      opts.maxAge = maxAge7Days;
    }
    response.cookies.set(cookie.name, cookie.value, {
      ...opts,
      sameSite: "lax",
      path: "/",
      secure: isHttps,
    });
  }

  if (rememberMe) {
    response.cookies.set(SESSION_VER_COOKIE, String(currentVersion), {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      maxAge: maxAge7Days,
    });

    response.cookies.set(DEVICE_ID_COOKIE, deviceId, {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
      maxAge: maxAge7Days,
    });

    response.cookies.set(LOGIN_AT_COOKIE, String(loginAt), {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
      maxAge: maxAge7Days,
    });

    response.cookies.set(REMEMBER_COOKIE, "1", {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
      maxAge: maxAge7Days,
    });

    response.cookies.set(SESSION_MODE_COOKIE, "remember", {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
      maxAge: maxAge7Days,
    });

    response.cookies.set(BROWSER_SESSION_COOKIE, "", {
      path: "/",
      sameSite: "lax",
      secure: isHttps,
      maxAge: 0,
      expires: new Date(0),
    });
  } else {
    response.cookies.set(SESSION_VER_COOKIE, String(currentVersion), {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
    });

    response.cookies.set(DEVICE_ID_COOKIE, deviceId, {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
    });

    response.cookies.set(LOGIN_AT_COOKIE, String(loginAt), {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
    });

    response.cookies.set(REMEMBER_COOKIE, "0", {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
    });

    response.cookies.set(SESSION_MODE_COOKIE, "tab", {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
    });

    // Session-only cookie (NO maxAge, NO expires): deleted automatically when browser closes
    response.cookies.set(BROWSER_SESSION_COOKIE, "1", {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
    });
  }

  return response;
}

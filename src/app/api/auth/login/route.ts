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

  const rl = checkRateLimit(
    `auth:login:${getClientIp(request)}`,
    RATE_LIMIT_AUTH
  );
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase is not configured." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  let email = "";
  let password = "";
  let rememberMe = false;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: unknown;
      password?: unknown;
      rememberMe?: unknown;
    };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    password = typeof body.password === "string" ? body.password : "";
    rememberMe = Boolean(body.rememberMe);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Email and password are required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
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

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Invalid email or password.",
      },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const sessionVersion = getUserSessionVersion(data.user);
  const deviceId = crypto.randomUUID();
  const loginAt = Date.now();
  const maxAge7Days = Math.floor(EXTENDED_MAX_AGE_MS / 1000);

  const response = NextResponse.json(
    {
      ok: true,
      user: data.user,
      sessionVersion,
      deviceId,
      loginAt,
      rememberMe,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  // Override every Supabase sb-* cookie with HTTP/HTTPS-safe flags; strip maxAge/expires when rememberMe=false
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
    response.cookies.set(SESSION_VER_COOKIE, String(sessionVersion), {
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
    // True browser-session cookies (NO maxAge, NO expires) deleted automatically when browser closes
    response.cookies.set(SESSION_VER_COOKIE, String(sessionVersion), {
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

    response.cookies.set(BROWSER_SESSION_COOKIE, "1", {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
    });
  }

  return response;
}

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { applySecurityHeaders } from "@/lib/apiSecurity";
import {
  EXTENDED_MAX_AGE_MS,
  SESSION_VER_COOKIE,
} from "@/lib/session-activity";
import {
  clearAllAuthCookies,
  isRequestHttps,
  verifyServerSession,
} from "@/lib/sessionGuard";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config";

const PUBLIC_AUTH_ROUTES = [
  "/login",
  "/signup",
  "/auth/callback",
  "/forgot-password",
];
const STATIC_ASSET_EXT_RE =
  /\.(svg|png|jpg|jpeg|gif|ico|webp|woff2?|css|js|map)$/i;

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Immediate passthrough for Next internals, manifests, and all static assets (0ms, zero auth overhead)
  if (
    pathname.startsWith("/_next/") ||
    pathname === "/manifest.json" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    STATIC_ASSET_EXT_RE.test(pathname)
  ) {
    return NextResponse.next({ request });
  }

  const isHttps = isRequestHttps(request);

  // Immediate passthrough for auth endpoints and health status (zero Supabase client instantiation)
  if (pathname.startsWith("/api/auth/") || pathname === "/api/status") {
    return applySecurityHeaders(NextResponse.next({ request }), isHttps);
  }

  const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const cookieNames = request.cookies.getAll().map((c) => c.name);

  if (isPublicAuthRoute) {
    const authPageRes = NextResponse.next({ request });
    // Anti-loop rule: when arriving on /login with a status or reason banner param, clear cookies without Supabase calls
    const loginStatus = request.nextUrl.searchParams.get("status");
    const loginReason = request.nextUrl.searchParams.get("reason");
    const isLoggedOutParam =
      request.nextUrl.searchParams.get("loggedOut") === "1";
    if (
      pathname === "/login" &&
      (isLoggedOutParam || Boolean(loginStatus) || Boolean(loginReason))
    ) {
      clearAllAuthCookies(authPageRes, cookieNames, isHttps);
    }
    return applySecurityHeaders(authPageRes, isHttps);
  }

  const isApiRoute = pathname.startsWith("/api");

  if (!isSupabaseConfigured()) {
    if (!isApiRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("error", "supabase_not_configured");
      return applySecurityHeaders(NextResponse.redirect(loginUrl), isHttps);
    }
    return applySecurityHeaders(NextResponse.next({ request }), isHttps);
  }

  const { url, publishableKey } = getSupabaseEnv();
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, {
            ...options,
            sameSite: "lax",
            path: "/",
            secure: isHttps,
          })
        );
      },
    },
  });

  const sessionResult = await verifyServerSession(supabase, request.cookies);

  if (!sessionResult.valid) {
    if (sessionResult.user) {
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Ignore upstream signOut errors while clearing local cookies
      }
    }

    if (isApiRoute) {
      const apiRes = NextResponse.json(
        {
          valid: false,
          reason: sessionResult.reason,
          error: "Authentication required.",
        },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
      return applySecurityHeaders(
        clearAllAuthCookies(apiRes, cookieNames, isHttps),
        isHttps
      );
    }

    if (isPublicAuthRoute) {
      // Already on /login or /signup — clear stale cookies and stay cleanly without redirecting
      return applySecurityHeaders(
        clearAllAuthCookies(supabaseResponse, cookieNames, isHttps),
        isHttps
      );
    }

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    if (sessionResult.reason === "signed_out_remotely") {
      loginUrl.search = "?reason=signed_out_remotely";
    } else if (sessionResult.reason === "session_expired") {
      loginUrl.search = "?reason=session_expired";
    } else {
      // unauthenticated or browser_closed -> clean /login (zero error banner)
      loginUrl.search = "";
    }
    const redirectRes = NextResponse.redirect(loginUrl);
    return applySecurityHeaders(
      clearAllAuthCookies(redirectRes, cookieNames, isHttps),
      isHttps
    );
  }

  // Auto-heal missing smartagri_session_ver cookie for valid authenticated sessions
  if (!request.cookies.get(SESSION_VER_COOKIE)?.value) {
    supabaseResponse.cookies.set(
      SESSION_VER_COOKIE,
      String(sessionResult.sessionVersion),
      {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        maxAge: Math.floor(EXTENDED_MAX_AGE_MS / 1000),
      }
    );
  }

  if (pathname === "/login" || pathname === "/signup" || pathname === "/") {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    const dashRedirect = NextResponse.redirect(dashboardUrl);
    if (!request.cookies.get(SESSION_VER_COOKIE)?.value) {
      dashRedirect.cookies.set(
        SESSION_VER_COOKIE,
        String(sessionResult.sessionVersion),
        {
          path: "/",
          httpOnly: true,
          sameSite: "lax",
          secure: isHttps,
          maxAge: Math.floor(EXTENDED_MAX_AGE_MS / 1000),
        }
      );
    }
    return applySecurityHeaders(dashRedirect, isHttps);
  }

  return applySecurityHeaders(supabaseResponse, isHttps);
}

export const config = {
  matcher: [
    "/((?!_next/|_next/static|_next/image|favicon.ico|manifest\\.webmanifest|manifest\\.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

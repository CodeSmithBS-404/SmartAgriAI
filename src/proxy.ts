import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  isSessionExpired,
  parseSessionMeta,
  SESSION_META_COOKIE,
} from "@/lib/session-activity";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config";

const PUBLIC_AUTH_ROUTES = ["/login", "/signup", "/auth/callback"];

function clearAuthCookiesOnResponse(
  request: NextRequest,
  response: NextResponse
) {
  for (const cookie of request.cookies.getAll()) {
    const lower = cookie.name.toLowerCase();
    if (
      lower.startsWith("sb-") ||
      lower.includes("supabase") ||
      cookie.name === SESSION_META_COOKIE
    ) {
      response.cookies.set(cookie.name, "", {
        path: "/",
        maxAge: 0,
        expires: new Date(0),
        sameSite: "lax",
      });
    }
  }
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isApiRoute = pathname.startsWith("/api");

  // Strict auth: never allow unauthenticated access even if env vars are missing
  if (!isSupabaseConfigured()) {
    if (!isPublicAuthRoute && !isApiRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("error", "supabase_not_configured");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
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
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // If returning directly from a logout redirect, keep cookies cleared and let /login render cleanly
  if (
    pathname === "/login" &&
    (request.nextUrl.searchParams.get("loggedOut") === "1" ||
      request.nextUrl.searchParams.get("reason") === "session_expired" ||
      request.nextUrl.searchParams.get("reason") === "inactive")
  ) {
    clearAuthCookiesOnResponse(request, supabaseResponse);
    return supabaseResponse;
  }

  // Validate and refresh session strictly on the server
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Enforce server-side session inactivity / max-age expiry from smartagri_session_meta
  const sessionMetaRaw = request.cookies.get(SESSION_META_COOKIE)?.value;
  const sessionMeta = parseSessionMeta(sessionMetaRaw);
  if (user && sessionMeta && isSessionExpired(sessionMeta)) {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Ignore upstream errors while clearing cookies
    }
    if (isApiRoute) {
      const expiredApi = NextResponse.json(
        { error: "Session expired due to inactivity." },
        { status: 401 }
      );
      clearAuthCookiesOnResponse(request, expiredApi);
      return expiredApi;
    }
    const expiredUrl = request.nextUrl.clone();
    expiredUrl.pathname = "/login";
    expiredUrl.search = "?reason=session_expired";
    const redirectRes = NextResponse.redirect(expiredUrl);
    clearAuthCookiesOnResponse(request, redirectRes);
    return redirectRes;
  }

  if (!user && !isPublicAuthRoute && !isApiRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  if (
    user &&
    (pathname === "/login" || pathname === "/signup" || pathname === "/")
  ) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

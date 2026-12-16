import { NextResponse, type NextRequest } from "next/server";
import {
  DEVICE_ID_COOKIE,
  EXTENDED_MAX_AGE_MS,
  LOGIN_AT_COOKIE,
  REMEMBER_COOKIE,
  SESSION_MODE_COOKIE,
  SESSION_VER_COOKIE,
} from "@/lib/session-activity";
import { getUserSessionVersion, isRequestHttps } from "@/lib/sessionGuard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createSafeUUID } from "@/lib/uuid";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code && isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const isHttps = isRequestHttps(request) || origin.startsWith("https://");
      const maxAgeSec = Math.floor(EXTENDED_MAX_AGE_MS / 1000);
      const sessionVer = data.user ? getUserSessionVersion(data.user) : 1;
      const response = NextResponse.redirect(`${origin}${next}`);
      response.cookies.set(SESSION_VER_COOKIE, String(sessionVer), {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: maxAgeSec,
        secure: isHttps,
      });
      response.cookies.set(DEVICE_ID_COOKIE, createSafeUUID(), {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: maxAgeSec,
        secure: isHttps,
      });
      response.cookies.set(LOGIN_AT_COOKIE, String(Date.now()), {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: maxAgeSec,
        secure: isHttps,
      });
      response.cookies.set(REMEMBER_COOKIE, "1", {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: maxAgeSec,
        secure: isHttps,
      });
      response.cookies.set(SESSION_MODE_COOKIE, "remember", {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: maxAgeSec,
        secure: isHttps,
      });
      return response;
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}

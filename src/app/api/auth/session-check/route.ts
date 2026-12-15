import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  EXTENDED_MAX_AGE_MS,
  REMEMBER_COOKIE,
  SESSION_VER_COOKIE,
} from "@/lib/session-activity";
import {
  clearAllAuthCookies,
  isRequestHttps,
  verifyServerSession,
} from "@/lib/sessionGuard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { valid: false, reason: "supabase_not_configured" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const cookieStore = await cookies();
  const cookieNames = cookieStore.getAll().map((c) => c.name);
  const isHttps = isRequestHttps(request);
  const hadSessionVerCookie = Boolean(cookieStore.get(SESSION_VER_COOKIE)?.value);

  const supabase = await createClient();
  const result = await verifyServerSession(supabase, cookieStore);

  if (!result.valid) {
    if (result.user) {
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Ignore upstream errors while forcing local logout
      }
    }

    const res = NextResponse.json(
      { valid: false, reason: result.reason },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
    return clearAllAuthCookies(res, cookieNames, isHttps);
  }

  const rememberMe = cookieStore.get(REMEMBER_COOKIE)?.value === "1";

  const res = NextResponse.json(
    {
      valid: true,
      user: {
        id: result.user.id,
        email: result.user.email || "",
        user_metadata: result.user.user_metadata ?? {},
      },
      userId: result.user.id,
      sessionVersion: result.sessionVersion,
      rememberMe,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  // Auto-heal missing smartagri_session_ver cookie for authenticated sessions
  if (!hadSessionVerCookie) {
    res.cookies.set(SESSION_VER_COOKIE, String(result.sessionVersion), {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      maxAge: Math.floor(EXTENDED_MAX_AGE_MS / 1000),
    });
  }

  return res;
}

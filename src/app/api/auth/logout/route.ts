import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_META_COOKIE } from "@/lib/session-activity";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function isAuthCookie(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.startsWith("sb-") ||
    lower.includes("supabase") ||
    name === SESSION_META_COOKIE
  );
}

export async function POST(request: NextRequest) {
  let scope: "local" | "global" = "local";
  try {
    const body = (await request.json().catch(() => ({}))) as {
      scope?: string;
    };
    if (body?.scope === "global") {
      scope = "global";
    }
  } catch {
    // Default to local scope
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut({ scope });
    } catch (err) {
      console.warn("[auth/logout] Supabase signOut warning:", {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const cookieStore = await cookies();
  const response = NextResponse.json(
    { ok: true, scope },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );

  // Explicitly clear every Supabase & SmartAgri session cookie so reload never re-authenticates
  const seen = new Set<string>();
  for (const c of [...cookieStore.getAll(), ...request.cookies.getAll()]) {
    if (!seen.has(c.name) && isAuthCookie(c.name)) {
      seen.add(c.name);
      response.cookies.set(c.name, "", {
        path: "/",
        maxAge: 0,
        expires: new Date(0),
        sameSite: "lax",
      });
    }
  }

  // Always clear custom session meta cookie even if absent in store
  response.cookies.set(SESSION_META_COOKIE, "", {
    path: "/",
    maxAge: 0,
    expires: new Date(0),
    sameSite: "lax",
  });

  return response;
}

import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_AUTH,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/apiSecurity";
import {
  clearAllAuthCookies,
  getUserSessionVersion,
  isRequestHttps,
} from "@/lib/sessionGuard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const rl = checkRateLimit(
    `auth:logout:${getClientIp(request)}`,
    RATE_LIMIT_AUTH
  );
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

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
      if (scope === "global") {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const nextVersion = user ? getUserSessionVersion(user) + 1 : 2;
        await supabase.auth
          .updateUser({
            data: {
              session_version: nextVersion,
            },
          })
          .catch((err) => {
            console.warn("[auth/logout] Failed to increment session_version:", {
              message: err instanceof Error ? err.message : String(err),
            });
          });
        await supabase.auth.signOut({ scope: "global" });
      } else {
        // Local signout / inactivity expiry: NEVER touch session_version or global tokens
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch (err) {
      console.warn("[auth/logout] Supabase signOut warning:", {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const cookieStore = await cookies();
  const isHttps = isRequestHttps(request);
  const response = NextResponse.json(
    { ok: true, scope },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );

  const cookieNames = Array.from(
    new Set([
      ...cookieStore.getAll().map((c) => c.name),
      ...request.cookies.getAll().map((c) => c.name),
    ])
  );

  return clearAllAuthCookies(response, cookieNames, isHttps);
}

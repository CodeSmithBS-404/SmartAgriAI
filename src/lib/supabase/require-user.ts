import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { verifyCsrfOrigin } from "@/lib/apiSecurity";
import { verifyServerSession } from "@/lib/sessionGuard";
import { isSupabaseConfigured } from "./config";
import { createClient } from "./server";

export async function requireAuthenticatedUser(request?: NextRequest) {
  if (request) {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) {
      return {
        user: null,
        supabase: null,
        errorResponse: csrfError,
      };
    }
  }

  if (!isSupabaseConfigured()) {
    return {
      user: null,
      supabase: null,
      errorResponse: NextResponse.json(
        {
          error:
            "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
        },
        { status: 500 }
      ),
    };
  }

  const supabase = await createClient();
  const cookieStore = await cookies();
  const sessionResult = await verifyServerSession(supabase, cookieStore);

  if (!sessionResult.valid) {
    return {
      user: null,
      supabase: null,
      errorResponse: NextResponse.json(
        {
          error: "Authentication required. Please sign in.",
          reason: sessionResult.reason,
        },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }

  return { user: sessionResult.user, supabase, errorResponse: null };
}

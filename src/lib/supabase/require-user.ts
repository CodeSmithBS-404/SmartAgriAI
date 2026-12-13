import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "./config";
import { createClient } from "./server";

export async function requireAuthenticatedUser() {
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
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      supabase: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }

  return { user, supabase, errorResponse: null };
}

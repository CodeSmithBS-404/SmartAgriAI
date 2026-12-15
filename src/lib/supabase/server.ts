import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { getSupabaseEnv, isSupabaseConfigured } from "./config";

export async function createClient(): Promise<SupabaseClient> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }

  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();
  let isHttps = false;
  try {
    const headerStore = await headers();
    const proto =
      headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase() ??
      "";
    const origin = headerStore.get("origin") ?? "";
    isHttps = proto === "https" || origin.startsWith("https://");
  } catch {
    isHttps = false;
  }

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, {
              ...options,
              sameSite: "lax",
              path: "/",
              secure: isHttps,
            })
          );
        } catch {
          // Ignored in Server Components; proxy.ts refreshes session cookies.
        }
      },
    },
  });
}

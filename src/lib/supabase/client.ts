"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv, isSupabaseConfigured } from "./config";

let cachedClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }
  if (!cachedClient) {
    const { url, publishableKey } = getSupabaseEnv();
    const isHttps =
      typeof window !== "undefined" && window.location.protocol === "https:";
    cachedClient = createBrowserClient(url, publishableKey, {
      cookieOptions: {
        sameSite: "lax",
        path: "/",
        secure: isHttps,
      },
    });
  }
  return cachedClient;
}

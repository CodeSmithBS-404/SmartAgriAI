import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyServerSession } from "@/lib/sessionGuard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=supabase_not_configured");
  }

  const supabase = await createClient();
  const cookieStore = await cookies();
  const result = await verifyServerSession(supabase, cookieStore);

  if (!result.valid) {
    if (result.reason === "signed_out_remotely") {
      redirect("/login?reason=signed_out_remotely");
    }
    if (result.reason === "session_expired") {
      redirect("/login?reason=session_expired");
    }
    redirect("/login");
  }

  redirect("/dashboard");
}

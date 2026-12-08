import { redirect } from "next/navigation";
import { HomeClient } from "@/components/HomeClient";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=supabase_not_configured");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const metaFullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const metaLocation =
    typeof user.user_metadata?.farm_location === "string"
      ? user.user_metadata.farm_location.trim()
      : "";
  const metaLat =
    typeof user.user_metadata?.farm_lat === "number"
      ? user.user_metadata.farm_lat
      : null;
  const metaLon =
    typeof user.user_metadata?.farm_lon === "number"
      ? user.user_metadata.farm_lon
      : null;

  return (
    <HomeClient
      initialUser={{
        id: user.id,
        email: user.email || "",
        fullName: metaFullName,
        farmLocation: metaLocation,
        farmLat: metaLat,
        farmLon: metaLon,
      }}
    />
  );
}

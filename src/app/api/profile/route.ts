import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are missing." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[profiles:GET] Supabase query error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  if (!data) {
    const metaName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : "";
    const metaLoc =
      typeof user.user_metadata?.farm_location === "string"
        ? user.user_metadata.farm_location.trim()
        : "Siliguri";

    const { data: inserted, error: insertErr } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: metaName,
        farm_name: "My Farm",
        farm_location: metaLoc || "Siliguri",
        preferred_language: "en",
        acreage: 2,
        primary_crop: "Wheat",
        crop_stage: "Vegetative",
        soil_type: "Alluvial Loam",
      })
      .select()
      .single();

    if (insertErr) {
      console.error("[profiles:GET:seed] Supabase upsert error:", {
        userId: user.id,
        code: insertErr.code,
        message: insertErr.message,
        details: insertErr.details,
      });
      return NextResponse.json({ error: insertErr.message }, { status: 403 });
    }
    return NextResponse.json({ profile: inserted });
  }

  return NextResponse.json({ profile: data });
}

export async function PUT(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are missing." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: {
    fullName?: string;
    farmName?: string;
    farmLocation?: string;
    preferredLanguage?: string;
    acreage?: number;
    primaryCrop?: string;
    cropStage?: string;
    soilType?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const payload = {
    id: user.id,
    full_name: body.fullName?.trim() ?? "",
    farm_name: body.farmName?.trim() || "My Farm",
    farm_location: body.farmLocation?.trim() || "Siliguri",
    preferred_language:
      body.preferredLanguage === "hi" || body.preferredLanguage === "bn"
        ? body.preferredLanguage
        : "en",
    acreage: Number(body.acreage) || 2,
    primary_crop: body.primaryCrop?.trim() || "Wheat",
    crop_stage: body.cropStage?.trim() || "Vegetative",
    soil_type: body.soilType?.trim() || "Alluvial Loam",
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(payload)
    .select()
    .single();

  if (error) {
    console.error("[profiles:PUT] Supabase upsert error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ profile: data });
}

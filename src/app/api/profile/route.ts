import { NextRequest, NextResponse } from "next/server";
import { verifyCsrfOrigin } from "@/lib/apiSecurity";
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
        : "";
    const metaAvatar =
      typeof user.user_metadata?.avatar_url === "string" &&
      user.user_metadata.avatar_url.startsWith("https://")
        ? user.user_metadata.avatar_url.trim()
        : null;
    const metaPhone =
      typeof user.user_metadata?.phone === "string"
        ? user.user_metadata.phone.trim().slice(0, 24)
        : "";

    const { data: inserted, error: insertErr } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: metaName,
        farm_name: "My Farm",
        farm_location: metaLoc,
        preferred_language: "en",
        acreage: 2,
        primary_crop: "Wheat",
        crop_stage: "Vegetative",
        soil_type: "Alluvial Loam",
        avatar_url: metaAvatar,
        phone: metaPhone,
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
  const csrfErr = verifyCsrfOrigin(request);
  if (csrfErr) return csrfErr;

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
    phone?: string;
    avatarUrl?: string | null;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsedAcreage = Number(body.acreage);
  const safeAcreage =
    Number.isFinite(parsedAcreage) && parsedAcreage > 0
      ? Math.min(10000, Math.max(0.1, parsedAcreage))
      : 2;

  const payload: Record<string, unknown> = {
    id: user.id,
    full_name: (body.fullName?.trim() ?? "").slice(0, 120),
    farm_name: (body.farmName?.trim() || "My Farm").slice(0, 120),
    farm_location: (body.farmLocation?.trim() ?? "").slice(0, 160),
    preferred_language:
      body.preferredLanguage === "hi" || body.preferredLanguage === "bn"
        ? body.preferredLanguage
        : "en",
    acreage: safeAcreage,
    primary_crop: (body.primaryCrop?.trim() || "Wheat").slice(0, 80),
    crop_stage: (body.cropStage?.trim() || "Vegetative").slice(0, 80),
    soil_type: (body.soilType?.trim() || "Alluvial Loam").slice(0, 80),
    updated_at: new Date().toISOString(),
  };

  if (typeof body.phone === "string") {
    payload.phone = body.phone.trim().slice(0, 24);
  }

  if (body.avatarUrl === null) {
    payload.avatar_url = null;
  } else if (
    typeof body.avatarUrl === "string" &&
    body.avatarUrl.trim().startsWith("https://")
  ) {
    payload.avatar_url = body.avatarUrl.trim().slice(0, 500);
  }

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

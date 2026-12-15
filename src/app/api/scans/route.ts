import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createSafeUUID } from "@/lib/uuid";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are missing." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const [
    {
      data: { user },
      error: userError,
    },
    {
      data: { session },
    },
  ] = await supabase.auth.getSession().then(async (sessionRes) => {
    const userRes = await supabase.auth.getUser();
    return [userRes, sessionRes] as const;
  });

  if (userError || !user) {
    console.error("[scan_history:GET] Auth verification failed:", {
      userId: null,
      hasSession: Boolean(session),
      authRole: "anon",
      userError: userError?.message ?? "No authenticated user",
    });
    return NextResponse.json(
      { error: "Authentication required to load scan history." },
      { status: 401 }
    );
  }

  console.info("[scan_history:GET] Querying scan_history:", {
    userId: user.id,
    userRole: user.role,
    hasSessionToken: Boolean(session?.access_token),
  });

  const { data, error } = await supabase
    .from("scan_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    console.error("[scan_history:GET] Supabase query error:", {
      userId: user.id,
      hasSession: Boolean(session),
      authRole: session?.access_token ? "authenticated" : "anon",
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return NextResponse.json(
      {
        error: `${error.message} (code: ${error.code ?? "unknown"})`,
        code: error.code,
        details: error.details,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ scans: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are missing." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const [
    {
      data: { user },
      error: userError,
    },
    {
      data: { session },
    },
  ] = await Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]);

  if (userError || !user) {
    console.error("[scan_history:POST] Auth verification failed:", {
      userId: null,
      hasSession: Boolean(session),
      authRole: "anon",
      userError: userError?.message ?? "No authenticated user",
    });
    return NextResponse.json(
      { error: "Authentication required to save scan." },
      { status: 401 }
    );
  }

  let body: {
    id?: string;
    cropName?: string;
    conditionType?: string;
    diseaseName?: string;
    confidence?: number;
    severity?: "Low" | "Moderate" | "Critical";
    isHealthy?: boolean;
    summary?: string;
    symptoms?: string[];
    organicTreatment?: string[];
    chemicalTreatment?: { steps: string[]; caution: string };
    preventionSteps?: string[];
    imageDataUrl?: string;
    timestamp?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  console.info("[scan_history:POST] Upserting scan_history:", {
    userId: user.id,
    hasSessionToken: Boolean(session?.access_token),
    scanId: body.id,
  });

  const { data, error } = await supabase
    .from("scan_history")
    .upsert({
      id: body.id || createSafeUUID(),
      user_id: user.id,
      crop_name: body.cropName || "Unknown Crop",
      disease_detected: body.diseaseName || "Leaf Diagnosis",
      confidence: Math.min(100, Math.max(0, Math.round(body.confidence ?? 0))),
      severity: body.severity || "Moderate",
      is_healthy: Boolean(body.isHealthy),
      summary: body.summary || "",
      symptoms: Array.isArray(body.symptoms) ? body.symptoms : [],
      treatment_plan: {
        conditionType: body.conditionType,
        organicTreatment: Array.isArray(body.organicTreatment)
          ? body.organicTreatment
          : [],
        chemicalTreatment: body.chemicalTreatment ?? { steps: [], caution: "" },
        preventionSteps: Array.isArray(body.preventionSteps)
          ? body.preventionSteps
          : [],
      },
      image_data_url: body.imageDataUrl || "",
      created_at: body.timestamp || new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error("[scan_history:POST] Supabase upsert error:", {
      userId: user.id,
      hasSession: Boolean(session),
      authRole: session?.access_token ? "authenticated" : "anon",
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return NextResponse.json(
      {
        error: `${error.message} (code: ${error.code ?? "unknown"})`,
        code: error.code,
        details: error.details,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ scan: data });
}

export async function DELETE(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are missing." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const [
    {
      data: { user },
      error: userError,
    },
    {
      data: { session },
    },
  ] = await Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]);

  if (userError || !user) {
    console.error("[scan_history:DELETE] Auth verification failed:", {
      userId: null,
      hasSession: Boolean(session),
      authRole: "anon",
    });
    return NextResponse.json(
      { error: "Authentication required to delete scan." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Missing scan id." }, { status: 400 });
  }

  const { error } = await supabase
    .from("scan_history")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("[scan_history:DELETE] Supabase delete error:", {
      userId: user.id,
      hasSession: Boolean(session),
      authRole: session?.access_token ? "authenticated" : "anon",
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return NextResponse.json(
      { error: `${error.message} (code: ${error.code ?? "unknown"})` },
      { status: 403 }
    );
  }

  return NextResponse.json({ deleted: true });
}

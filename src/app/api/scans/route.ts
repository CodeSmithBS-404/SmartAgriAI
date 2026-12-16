import { NextRequest, NextResponse } from "next/server";
import { deleteFromCloudinary, uploadLeafScanWithMeta } from "@/lib/cloudinary";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { DiagnosisReport } from "@/lib/types";
import { createSafeUUID } from "@/lib/uuid";

function isMissingColumnError(code?: string, message?: string): boolean {
  const msg = (message || "").toLowerCase();
  return (
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("column") ||
    msg.includes("schema cache")
  );
}

function isMissingTableError(code?: string, message?: string): boolean {
  const msg = (message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

export async function GET() {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser();
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json(
        { error: "Authentication required to load scan history." },
        { status: 401 }
      )
    );
  }

  const { data, error } = await supabase
    .from("scan_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) {
    if (isMissingTableError(error.code, error.message)) {
      return NextResponse.json({
        scans: [],
        savedToCloud: false,
        tableMissing: true,
        cloudError: error.message,
      });
    }
    console.error("[scan_history:GET] Supabase query error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
    });
    return NextResponse.json(
      {
        error: `${error.message} (code: ${error.code ?? "unknown"})`,
        savedToCloud: false,
        cloudError: error.message,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ scans: data ?? [], savedToCloud: true });
}

export async function POST(request: NextRequest) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json(
        { error: "Authentication required to save scan." },
        { status: 401 }
      )
    );
  }

  let body: Partial<DiagnosisReport> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = body.id?.trim() || createSafeUUID();
  const createdAt = body.timestamp || new Date().toISOString();
  const updatedAt = body.updatedAt || new Date().toISOString();
  let imageUrl = body.imageDataUrl || "";
  let thumbUrl = body.thumbnailUrl || "";
  let cloudinaryPublicId = body.cloudinaryPublicId;

  if (
    imageUrl &&
    /^data:image\/(jpeg|png|webp);base64,/i.test(imageUrl.trim())
  ) {
    const cloudRes = await uploadLeafScanWithMeta(imageUrl.trim(), id);
    if (cloudRes) {
      imageUrl = cloudRes.secureUrl;
      thumbUrl = cloudRes.thumbnailUrl;
      cloudinaryPublicId = cloudRes.publicId;
    }
  }

  const corePayload = {
    id,
    user_id: user.id,
    crop_name: body.cropName || "Unknown Crop",
    disease_detected: body.diseaseName || "Leaf Diagnosis",
    confidence: Math.min(100, Math.max(0, Math.round(body.confidence ?? 0))),
    severity: body.severity || "Moderate",
    is_healthy: Boolean(body.isHealthy),
    summary: body.summary || "",
    symptoms: Array.isArray(body.symptoms) ? body.symptoms : [],
    treatment_plan: {
      title: body.title,
      conditionType: body.conditionType,
      organicTreatment: Array.isArray(body.organicTreatment)
        ? body.organicTreatment
        : [],
      organicDetails: body.organicDetails,
      chemicalTreatment: body.chemicalTreatment ?? { steps: [], caution: "" },
      preventionSteps: Array.isArray(body.preventionSteps)
        ? body.preventionSteps
        : [],
      language: body.language || "en",
      cloudinaryPublicId,
      thumbnailUrl: thumbUrl.startsWith("https://") ? thumbUrl : undefined,
      clarityStatus: body.clarityStatus,
      affectedPart: body.affectedPart || "leaf",
      pinned: Boolean(body.pinned),
    },
    image_data_url: imageUrl,
    created_at: createdAt,
  };

  const extendedPayload = {
    ...corePayload,
    title: body.title || null,
    affected_part: body.affectedPart || "leaf",
    thumbnail_url: thumbUrl,
    cloudinary_public_id: cloudinaryPublicId || null,
    clarity_status: body.clarityStatus || null,
    pinned: Boolean(body.pinned),
    language: body.language || "en",
    updated_at: updatedAt,
  };

  let { data, error } = await supabase
    .from("scan_history")
    .upsert(extendedPayload)
    .select()
    .single();

  if (error && isMissingColumnError(error.code, error.message)) {
    console.warn("[scan_history:POST] Extended columns missing, retrying core columns:", {
      code: error.code,
      message: error.message,
    });
    const retryCore = await supabase
      .from("scan_history")
      .upsert(corePayload)
      .select()
      .single();
    data = retryCore.data;
    error = retryCore.error;
  }

  if (error && imageUrl.startsWith("data:")) {
    const compactImg = thumbUrl && thumbUrl.length < 75000 ? thumbUrl : "";
    const retrySmall = await supabase
      .from("scan_history")
      .upsert({
        ...corePayload,
        image_data_url: compactImg,
      })
      .select()
      .single();
    data = retrySmall.data;
    error = retrySmall.error;
  }

  if (error) {
    if (isMissingTableError(error.code, error.message)) {
      return NextResponse.json({
        savedToCloud: false,
        tableMissing: true,
        cloudError: error.message,
        record: { ...body, id, timestamp: createdAt },
      });
    }
    console.error("[scan_history:POST] Supabase upsert error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
    });
    return NextResponse.json(
      {
        error: `${error.message} (code: ${error.code ?? "unknown"})`,
        savedToCloud: false,
        cloudError: error.message,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    savedToCloud: true,
    scan: data,
    record: data,
  });
}

export async function DELETE(request: NextRequest) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json(
        { error: "Authentication required to delete scan." },
        { status: 401 }
      )
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();

  if (!id) {
    // Clear all scans for user when ?all=1
    if (searchParams.get("all") === "1") {
      const { data: rows } = await supabase
        .from("scan_history")
        .select("*")
        .eq("user_id", user.id);

      if (Array.isArray(rows)) {
        await Promise.all(
          rows.map((row) => {
            const r = row as Record<string, unknown>;
            const plan = (r.treatment_plan ?? {}) as Record<string, unknown>;
            const pubId =
              (typeof r.cloudinary_public_id === "string" &&
                r.cloudinary_public_id) ||
              (typeof plan.cloudinaryPublicId === "string" &&
                plan.cloudinaryPublicId) ||
              "";
            return pubId ? deleteFromCloudinary(pubId) : Promise.resolve(false);
          })
        );
      }

      const { error } = await supabase
        .from("scan_history")
        .delete()
        .eq("user_id", user.id);

      if (error && !isMissingTableError(error.code, error.message)) {
        return NextResponse.json(
          { error: error.message, savedToCloud: false },
          { status: 403 }
        );
      }
      return NextResponse.json({ deleted: true, cleared: true, savedToCloud: true });
    }
    return NextResponse.json({ error: "Missing scan id." }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("scan_history")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const row = existing as Record<string, unknown>;
    const plan = (row.treatment_plan ?? {}) as Record<string, unknown>;
    const publicId =
      (typeof row.cloudinary_public_id === "string" &&
        row.cloudinary_public_id) ||
      (typeof plan.cloudinaryPublicId === "string" &&
        plan.cloudinaryPublicId) ||
      "";
    if (publicId) {
      await deleteFromCloudinary(publicId);
    }
  }

  const { error } = await supabase
    .from("scan_history")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error && !isMissingTableError(error.code, error.message)) {
    console.error("[scan_history:DELETE] Supabase delete error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
    });
    return NextResponse.json(
      { error: `${error.message} (code: ${error.code ?? "unknown"})` },
      { status: 403 }
    );
  }

  return NextResponse.json({ deleted: true, savedToCloud: true });
}

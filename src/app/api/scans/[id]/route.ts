import { NextRequest, NextResponse } from "next/server";
import { isValidUuid } from "@/lib/apiSecurity";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";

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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid scan id." }, { status: 400 });
  }

  let body: { title?: string; pinned?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const patchPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (typeof body.title === "string") {
    patchPayload.title = body.title.trim().slice(0, 80);
  }
  if (typeof body.pinned === "boolean") {
    patchPayload.pinned = body.pinned;
  }

  // Also mirror title/pinned into treatment_plan JSONB so older schemas retain updates
  const { data: existing } = await supabase
    .from("scan_history")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  const existingPlan =
    existing && typeof (existing as Record<string, unknown>).treatment_plan === "object"
      ? ((existing as Record<string, unknown>).treatment_plan as Record<string, unknown>)
      : {};

  const mergedPlan = {
    ...existingPlan,
    ...(typeof body.title === "string"
      ? { title: body.title.trim().slice(0, 80) }
      : {}),
    ...(typeof body.pinned === "boolean" ? { pinned: body.pinned } : {}),
  };
  patchPayload.treatment_plan = mergedPlan;

  let { error } = await supabase
    .from("scan_history")
    .update(patchPayload)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error && isMissingColumnError(error.code, error.message)) {
    const fallbackRes = await supabase
      .from("scan_history")
      .update({ treatment_plan: mergedPlan })
      .eq("id", id)
      .eq("user_id", user.id);
    error = fallbackRes.error;
  }

  if (error && !isMissingTableError(error.code, error.message)) {
    console.error("[scan_history:PATCH] Supabase error:", error);
    return NextResponse.json(
      { error: error.message, savedToCloud: false, cloudError: error.message },
      { status: 403 }
    );
  }

  return NextResponse.json({ updated: true, savedToCloud: !error });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid scan id." }, { status: 400 });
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
    console.error("[scan_history:DELETE] Supabase error:", error);
    return NextResponse.json(
      { error: error.message, savedToCloud: false, cloudError: error.message },
      { status: 403 }
    );
  }

  return NextResponse.json({ deleted: true, savedToCloud: !error });
}

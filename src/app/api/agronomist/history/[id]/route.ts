import { NextRequest, NextResponse } from "next/server";
import { isValidUuid } from "@/lib/apiSecurity";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { ChatMessage, Language } from "@/lib/types";

function isMissingTableError(code?: string, message?: string): boolean {
  const msg = (message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

function isMissingPinnedColumnError(code?: string, message?: string): boolean {
  const msg = (message || "").toLowerCase();
  return (
    (code === "42703" || code === "PGRST204" || msg.includes("column")) &&
    msg.includes("pinned")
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
    return NextResponse.json({ error: "Invalid session id." }, { status: 400 });
  }

  let body: {
    title?: string;
    language?: Language;
    messages?: ChatMessage[];
    pinned?: boolean;
  } = {};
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
  if (body.language === "en" || body.language === "hi" || body.language === "bn") {
    patchPayload.language = body.language;
  }
  if (Array.isArray(body.messages)) {
    patchPayload.messages = body.messages;
  }
  if (typeof body.pinned === "boolean") {
    patchPayload.pinned = body.pinned;
  }

  let { error } = await supabase
    .from("chat_sessions")
    .update(patchPayload)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error && isMissingPinnedColumnError(error.code, error.message)) {
    const fallbackPayload = { ...patchPayload };
    delete fallbackPayload.pinned;
    if (Object.keys(fallbackPayload).length > 1) {
      const retry = await supabase
        .from("chat_sessions")
        .update(fallbackPayload)
        .eq("id", id)
        .eq("user_id", user.id);
      error = retry.error;
    } else {
      error = null;
    }
  }

  if (error && !isMissingTableError(error.code, error.message)) {
    console.error("[chat_sessions:PATCH] Supabase error:", error);
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ updated: true });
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
    return NextResponse.json({ error: "Invalid session id." }, { status: 400 });
  }

  const { error } = await supabase
    .from("chat_sessions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error && !isMissingTableError(error.code, error.message)) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ deleted: true });
}

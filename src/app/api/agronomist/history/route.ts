import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { createSafeUUID } from "@/lib/uuid";
import type { ChatMessage, ChatSession, Language } from "@/lib/types";

interface ChatSessionRow {
  id: string;
  user_id: string;
  title: string;
  language: Language;
  messages: ChatMessage[];
  pinned?: boolean;
  created_at: string;
  updated_at: string;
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

function isMissingColumnError(code?: string, message?: string): boolean {
  const msg = (message || "").toLowerCase();
  return (
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("column") ||
    msg.includes("schema cache")
  );
}

function mapRowToSession(row: ChatSessionRow): ChatSession {
  return {
    id: row.id,
    title: row.title || "Agronomist Chat",
    language:
      row.language === "hi" || row.language === "bn" ? row.language : "en",
    messages: Array.isArray(row.messages) ? row.messages : [],
    pinned: Boolean(row.pinned),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function GET() {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser();
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const { data, error } = await supabase
    .from("chat_sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(40);

  if (error) {
    if (isMissingTableError(error.code, error.message)) {
      return NextResponse.json({
        sessions: [],
        tableMissing: true,
        savedToCloud: false,
        cloudError: error.message,
      });
    }
    console.error("[chat_sessions:GET] Supabase error:", error);
    return NextResponse.json(
      { error: error.message, savedToCloud: false, cloudError: error.message },
      { status: 403 }
    );
  }

  return NextResponse.json({
    savedToCloud: true,
    sessions: ((data ?? []) as ChatSessionRow[]).map(mapRowToSession),
  });
}

async function upsertSession(request: NextRequest) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  let body: Partial<ChatSession> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = body.id?.trim() || createSafeUUID();
  const title = (body.title || "Agronomist Chat").trim().slice(0, 80);
  const language: Language =
    body.language === "hi" || body.language === "bn" ? body.language : "en";
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const pinned = Boolean(body.pinned);
  const nowIso = new Date().toISOString();

  const corePayload = {
    id,
    user_id: user.id,
    title,
    messages,
    created_at: body.createdAt || nowIso,
    updated_at: body.updatedAt || nowIso,
  };

  let { data, error } = await supabase
    .from("chat_sessions")
    .upsert({
      ...corePayload,
      language,
      pinned,
    })
    .select()
    .single();

  if (error && isMissingColumnError(error.code, error.message)) {
    console.warn("[chat_sessions:UPSERT] Optional column missing, retrying without pinned:", {
      code: error.code,
      message: error.message,
    });
    const retryWithLang = await supabase
      .from("chat_sessions")
      .upsert({
        ...corePayload,
        language,
      })
      .select()
      .single();
    data = retryWithLang.data;
    error = retryWithLang.error;

    if (error && isMissingColumnError(error.code, error.message)) {
      console.warn("[chat_sessions:UPSERT] Retrying with core columns only:", {
        code: error.code,
        message: error.message,
      });
      const retryCore = await supabase
        .from("chat_sessions")
        .upsert(corePayload)
        .select()
        .single();
      data = retryCore.data;
      error = retryCore.error;
    }
  }

  const localSession: ChatSession = {
    id,
    title,
    language,
    messages,
    pinned,
    createdAt: body.createdAt || nowIso,
    updatedAt: body.updatedAt || nowIso,
  };

  if (error) {
    if (isMissingTableError(error.code, error.message)) {
      return NextResponse.json({
        saved: false,
        savedToCloud: false,
        tableMissing: true,
        cloudError: error.message,
        record: localSession,
        session: localSession,
      });
    }
    console.error("[chat_sessions:UPSERT] Supabase error:", error);
    return NextResponse.json(
      {
        error: error.message,
        savedToCloud: false,
        cloudError: error.message,
        record: localSession,
      },
      { status: 403 }
    );
  }

  const mapped = mapRowToSession(data as ChatSessionRow);
  const finalSession = { ...mapped, pinned: mapped.pinned || pinned };
  return NextResponse.json({
    saved: true,
    savedToCloud: true,
    record: finalSession,
    session: finalSession,
  });
}

export async function POST(request: NextRequest) {
  return upsertSession(request);
}

export async function PATCH(request: NextRequest) {
  return upsertSession(request);
}

export async function DELETE(request: NextRequest) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const { error } = await supabase
    .from("chat_sessions")
    .delete()
    .eq("user_id", user.id);

  // Also clean legacy single-stream messages safely
  await supabase.from("chat_messages").delete().eq("user_id", user.id);

  if (error && !isMissingTableError(error.code, error.message)) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ cleared: true });
}

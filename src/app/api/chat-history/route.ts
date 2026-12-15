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
    .from("chat_messages")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(60);

  if (error) {
    console.error("[chat_messages:GET] Supabase query error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ messages: data ?? [] });
}

export async function POST(request: NextRequest) {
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
    id?: string;
    role?: "user" | "assistant";
    content?: string;
    contextTag?: string;
    timestamp?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.content || (body.role !== "user" && body.role !== "assistant")) {
    return NextResponse.json({ error: "Invalid chat message." }, { status: 400 });
  }

  const { error } = await supabase.from("chat_messages").insert({
    id: body.id || createSafeUUID(),
    user_id: user.id,
    role: body.role,
    content: body.content,
    context_tag: body.contextTag ?? null,
    created_at: body.timestamp || new Date().toISOString(),
  });

  if (error) {
    console.error("[chat_messages:POST] Supabase insert error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ saved: true });
}

export async function DELETE() {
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

  const { error } = await supabase
    .from("chat_messages")
    .delete()
    .eq("user_id", user.id);

  if (error) {
    console.error("[chat_messages:DELETE] Supabase delete error:", {
      userId: user.id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  return NextResponse.json({ cleared: true });
}

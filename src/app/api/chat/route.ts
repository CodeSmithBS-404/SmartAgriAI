import { NextRequest, NextResponse } from "next/server";
import {
  formatGeminiErrorMessage,
  GeminiBusyError,
  generateWithGeminiFallback,
} from "@/lib/gemini";
import { buildCriticalLanguageRule, resolveLanguage } from "@/lib/language";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { ChatMessage } from "@/lib/types";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAuthenticatedUser();
  if (errorResponse) return errorResponse;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY is missing. Add it to .env.local to use the AI Agronomist Chat.",
      },
      { status: 500 }
    );
  }

  let body: {
    message?: string;
    history?: Pick<ChatMessage, "role" | "content">[];
    language?: string;
    locationName?: string;
    farmContext?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const message = body.message?.trim();
  if (!message) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  const { targetLanguage } = resolveLanguage(body.language);
  const locationName = body.locationName || "India";
  const languageRule = buildCriticalLanguageRule(targetLanguage, {
    fields: "headings, bullet points, table headers/cells, dosages, timings, and agronomic advice",
  });

  try {
    const historyTranscript = (body.history ?? [])
      .slice(-10)
      .map((m) => `${m.role === "user" ? "Farmer" : "Agronomist"}: ${m.content}`)
      .join("\n");

    const strictDirective = `CRITICAL: Output language MUST be strictly ${targetLanguage}. Never reply in any other language, even if prior context or user typos look ambiguous.`;

    const systemPrompt = `${strictDirective}
${languageRule}

You are AgriSmart AI, a practical, empathetic, science-backed agronomist helping farmers in ${locationName}.
${body.farmContext ? `Live Farm Context: ${body.farmContext}` : ""}
Format your answer cleanly using Markdown (concise headings, bullet points, bold key dosages/timings, and tables where helpful). Include organic and safe integrated pest/crop advice where relevant.
${strictDirective}`;

    const fullPrompt = historyTranscript
      ? `${systemPrompt}\n\nRecent conversation:\n${historyTranscript}\n\nFarmer: ${message}\n\n${strictDirective}`
      : `${systemPrompt}\n\nFarmer: ${message}\n\n${strictDirective}`;

    const { response } = await generateWithGeminiFallback(apiKey, {
      contents: fullPrompt,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "AI returned an empty response. Please retry." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (err) {
    if (err instanceof GeminiBusyError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: formatGeminiErrorMessage(err) },
      { status: 502 }
    );
  }
}

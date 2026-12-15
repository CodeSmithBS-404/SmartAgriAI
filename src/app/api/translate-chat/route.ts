import { NextRequest, NextResponse } from "next/server";
import {
  formatGeminiErrorMessage,
  GeminiBusyError,
  generateWithGeminiFallback,
} from "@/lib/gemini";
import {
  buildCriticalLanguageRule,
  resolveLanguage,
  stripJsonFences,
} from "@/lib/language";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";

interface TranslateChatItem {
  id: string;
  text: string;
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAuthenticatedUser();
  if (errorResponse) return errorResponse;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is missing. Add it to .env.local to translate." },
      { status: 500 }
    );
  }

  let body: {
    messages?: TranslateChatItem[];
    followUpChips?: string[];
    targetLanguage?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const items = Array.isArray(body.messages)
    ? body.messages.filter(
        (m): m is TranslateChatItem =>
          Boolean(m) && typeof m.id === "string" && typeof m.text === "string"
      )
    : [];

  const chips = Array.isArray(body.followUpChips)
    ? body.followUpChips.filter((c): c is string => typeof c === "string")
    : [];

  if (items.length === 0 && chips.length === 0) {
    return NextResponse.json({ translations: {}, translatedChips: [] });
  }

  const { targetLanguage } = resolveLanguage(body.targetLanguage);
  const languageRule = buildCriticalLanguageRule(targetLanguage, {
    fields: "every translated message string and follow-up chip string",
    enumNote:
      'Keep ONLY the JSON property keys ("translations", message id keys, and "translatedChips") unchanged. Preserve Markdown headings, lists, bold dosages, and tables.',
  });

  try {
    const prompt = `${languageRule}

CRITICAL: Output language MUST be strictly ${targetLanguage}. Never reply in any other language.

Translate each item in "messages" and each string in "followUpChips" into ${targetLanguage}.
Return strictly valid JSON (no markdown fences) matching:
{
  "translations": {
    "<id>": "<translated text in ${targetLanguage}>"
  },
  "translatedChips": ["<translated chip in ${targetLanguage}>"]
}

Input:
${JSON.stringify({ messages: items, followUpChips: chips })}

${languageRule}`;

    const { response } = await generateWithGeminiFallback(apiKey, {
      contents: prompt,
      config: {
        systemInstruction: languageRule,
        responseMimeType: "application/json",
      },
    });

    const raw = stripJsonFences(response.text || "");
    const parsed = JSON.parse(raw) as {
      translations?: Record<string, string>;
      translatedChips?: string[];
    };

    if (!parsed || typeof parsed !== "object" || !parsed.translations) {
      return NextResponse.json(
        { error: "Translation service returned an invalid format. Please retry." },
        { status: 502 }
      );
    }

    const expectsDevanagari = targetLanguage.toLowerCase().includes("hindi");
    const expectsBengali = targetLanguage.toLowerCase().includes("bengali");

    const translations: Record<string, string> = {};
    for (const item of items) {
      const val = parsed.translations[item.id];
      if (typeof val !== "string" || !val.trim()) {
        return NextResponse.json(
          { error: "Translation service returned incomplete messages. Please retry." },
          { status: 502 }
        );
      }
      const trimmedVal = val.trim();
      if (
        expectsDevanagari &&
        /[a-zA-Z]{4,}/.test(item.text) &&
        !/[\u0900-\u097F]/.test(trimmedVal)
      ) {
        return NextResponse.json(
          { error: "Hindi translation check failed. Please retry." },
          { status: 502 }
        );
      }
      if (
        expectsBengali &&
        /[a-zA-Z]{4,}/.test(item.text) &&
        !/[\u0980-\u09FF]/.test(trimmedVal)
      ) {
        return NextResponse.json(
          { error: "Bengali translation check failed. Please retry." },
          { status: 502 }
        );
      }
      translations[item.id] = trimmedVal;
    }

    const translatedChips = chips.map((c, idx) => {
      const val = parsed.translatedChips?.[idx];
      return typeof val === "string" && val.trim() ? val.trim() : c;
    });

    return NextResponse.json({ translations, translatedChips });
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

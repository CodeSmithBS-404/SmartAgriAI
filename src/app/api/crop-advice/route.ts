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
import { createSafeUUID } from "@/lib/uuid";
import type { CropAdvisorResult, SoilAdvisorInput } from "@/lib/types";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAuthenticatedUser();
  if (errorResponse) return errorResponse;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY is missing. Add it to .env.local to generate AI crop & fertilizer plans.",
      },
      { status: 500 }
    );
  }

  let body: { input?: SoilAdvisorInput; language?: string; locationName?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const input = body.input;
  if (!input) {
    return NextResponse.json({ error: "Missing soil input parameters." }, { status: 400 });
  }

  const { code: language, targetLanguage } = resolveLanguage(body.language);
  const languageRule = buildCriticalLanguageRule(targetLanguage, {
    fields:
      "summary, recommendations[].crop, expectedYieldPerAcre, estimatedNetProfitPerAcre, reason, fertilizerSchedule[].stage, timing, fertilizer, dosage, purpose, and soilAmendments",
    enumNote:
      'Keep ONLY the JSON property keys and the "waterRequirement" enum ("Low" | "Moderate" | "High") in English so the frontend UI does not break.',
  });

  try {
    const prompt = `${languageRule}

Respond exclusively in ${targetLanguage}. Do not switch or mix languages unless the user explicitly asks.
You are a precision agronomist. Given these farm soil & climate metrics:
- Nitrogen (N): ${input.nitrogen} kg/ha
- Phosphorus (P): ${input.phosphorus} kg/ha
- Potassium (K): ${input.potassium} kg/ha
- Soil pH: ${input.ph}
- Rainfall: ${input.rainfall} mm
- Temperature: ${input.temperature} °C
- Soil Type: ${input.soilType}
- Season: ${input.season}
- Location: ${body.locationName || "India"}

Return strictly valid JSON (no markdown) matching:
{
  "soilHealthScore": number (0-100),
  "summary": "string (1-2 sentences in ${targetLanguage})",
  "recommendations": [
    {
      "crop": "string (crop name in ${targetLanguage})",
      "matchPercent": number (60-99),
      "expectedYieldPerAcre": "string (quantity and unit in ${targetLanguage})",
      "waterRequirement": "Low" | "Moderate" | "High",
      "estimatedRoiPercent": number,
      "estimatedNetProfitPerAcre": "string (in ₹, unit/label in ${targetLanguage})",
      "reason": "string (agronomic explanation in ${targetLanguage})"
    }
  ],
  "fertilizerSchedule": [
    {
      "stage": "string (growth stage in ${targetLanguage})",
      "timing": "string (timing in ${targetLanguage})",
      "fertilizer": "string (fertilizer name in ${targetLanguage})",
      "dosage": "string (dosage in ${targetLanguage})",
      "purpose": "string (purpose in ${targetLanguage})"
    }
  ],
  "soilAmendments": ["string (soil amendment advice in ${targetLanguage})"]
}
Provide exactly 3 crops in "recommendations" and 3 steps in "fertilizerSchedule".

${languageRule}`;

    const { response } = await generateWithGeminiFallback(apiKey, {
      contents: prompt,
      config: {
        systemInstruction: languageRule,
        responseMimeType: "application/json",
      },
    });

    const raw = stripJsonFences(response.text || "");
    if (!raw) {
      return NextResponse.json(
        { error: "AI returned an empty crop advice response. Please retry." },
        { status: 502 }
      );
    }

    let parsed: Omit<
      CropAdvisorResult,
      "id" | "timestamp" | "input" | "nutrientComparison"
    >;
    try {
      parsed = JSON.parse(raw) as Omit<
        CropAdvisorResult,
        "id" | "timestamp" | "input" | "nutrientComparison"
      >;
    } catch {
      console.warn("[crop-advice] Unparseable Gemini text:", raw.slice(0, 180));
      return NextResponse.json(
        { error: "AI returned an unreadable crop advice response. Please retry." },
        { status: 502 }
      );
    }

    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      return NextResponse.json(
        { error: "AI response did not contain crop recommendations. Please retry." },
        { status: 502 }
      );
    }

    const result: CropAdvisorResult = {
      id: createSafeUUID(),
      timestamp: new Date().toISOString(),
      language,
      input,
      soilHealthScore: Math.min(100, Math.max(0, Math.round(parsed.soilHealthScore ?? 75))),
      summary: parsed.summary || "",
      nutrientComparison: [
        { nutrient: "Nitrogen (N)", current: input.nitrogen, optimalMin: 70, optimalMax: 110, unit: "kg/ha" },
        { nutrient: "Phosphorus (P)", current: input.phosphorus, optimalMin: 35, optimalMax: 60, unit: "kg/ha" },
        { nutrient: "Potassium (K)", current: input.potassium, optimalMin: 40, optimalMax: 65, unit: "kg/ha" },
      ],
      recommendations: parsed.recommendations.slice(0, 3),
      fertilizerSchedule: Array.isArray(parsed.fertilizerSchedule)
        ? parsed.fertilizerSchedule
        : [],
      soilAmendments: Array.isArray(parsed.soilAmendments)
        ? parsed.soilAmendments
        : [],
    };

    return NextResponse.json(result);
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

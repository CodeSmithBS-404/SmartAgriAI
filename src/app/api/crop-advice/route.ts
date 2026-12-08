import { NextRequest, NextResponse } from "next/server";
import {
  formatGeminiErrorMessage,
  GeminiBusyError,
  generateWithGeminiFallback,
} from "@/lib/gemini";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { CropAdvisorResult, Language, SoilAdvisorInput } from "@/lib/types";

const LANG_NAMES: Record<Language, string> = {
  en: "English",
  hi: "Hindi",
  bn: "Bengali",
};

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

  let body: { input?: SoilAdvisorInput; language?: Language; locationName?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const input = body.input;
  if (!input) {
    return NextResponse.json({ error: "Missing soil input parameters." }, { status: 400 });
  }

  const language: Language =
    body.language === "hi" || body.language === "bn" ? body.language : "en";

  try {
    const prompt = `You are a precision agronomist. Given these farm soil & climate metrics:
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
  "summary": "string (1-2 sentences)",
  "recommendations": [
    {
      "crop": "string",
      "matchPercent": number (60-99),
      "expectedYieldPerAcre": "string",
      "waterRequirement": "Low" | "Moderate" | "High",
      "estimatedRoiPercent": number,
      "estimatedNetProfitPerAcre": "string (in ₹)",
      "reason": "string"
    }
  ],
  "fertilizerSchedule": [
    {
      "stage": "string",
      "timing": "string",
      "fertilizer": "string",
      "dosage": "string",
      "purpose": "string"
    }
  ],
  "soilAmendments": ["string"]
}
Provide exactly 3 crops in "recommendations" and 3 steps in "fertilizerSchedule". Write all explanatory text in ${LANG_NAMES[language]}.`;

    const { response } = await generateWithGeminiFallback(apiKey, {
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const raw = response.text?.trim() || "";
    if (!raw) {
      return NextResponse.json(
        { error: "AI returned an empty crop advice response. Please retry." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(raw) as Omit<
      CropAdvisorResult,
      "id" | "timestamp" | "input" | "nutrientComparison"
    >;

    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      return NextResponse.json(
        { error: "AI response did not contain crop recommendations. Please retry." },
        { status: 502 }
      );
    }

    const result: CropAdvisorResult = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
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

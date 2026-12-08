import { NextRequest, NextResponse } from "next/server";
import {
  formatGeminiErrorMessage,
  GeminiBusyError,
  generateWithGeminiFallback,
} from "@/lib/gemini";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { DiagnosisReport, Language } from "@/lib/types";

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
          "GEMINI_API_KEY is missing. Add it to .env.local to run AI leaf disease diagnostics.",
      },
      { status: 500 }
    );
  }

  let body: {
    imageDataUrl?: string;
    rasterBase64?: string;
    mimeType?: string;
    language?: Language;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.rasterBase64) {
    return NextResponse.json(
      { error: "Missing leaf image data. Please upload or select a leaf photo." },
      { status: 400 }
    );
  }

  const language: Language =
    body.language === "hi" || body.language === "bn" ? body.language : "en";

  try {
    const prompt = `You are an expert plant pathologist and agronomist. Analyze this crop leaf image carefully.
Respond strictly in valid JSON with no markdown fences, matching this exact schema:
{
  "cropName": "string",
  "diseaseName": "string",
  "confidence": number (0-100),
  "severity": "Low" | "Moderate" | "Critical",
  "isHealthy": boolean,
  "summary": "string (1-2 concise sentences)",
  "symptoms": ["string", "string", "string"],
  "organicTreatment": ["string", "string", "string"],
  "chemicalTreatment": {
    "steps": ["string", "string"],
    "caution": "string"
  },
  "preventionSteps": ["string", "string", "string"]
}
Write all descriptive text values in ${LANG_NAMES[language]}. Keep "severity" strictly as "Low", "Moderate", or "Critical".`;

    const { response } = await generateWithGeminiFallback(apiKey, {
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: body.mimeType || "image/png",
                data: body.rasterBase64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text?.trim() || "";
    if (!rawText) {
      return NextResponse.json(
        { error: "AI returned an empty diagnosis response. Please retry." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as Omit<
      DiagnosisReport,
      "id" | "timestamp" | "imageDataUrl"
    >;

    const report: DiagnosisReport = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      imageDataUrl: body.imageDataUrl || "",
      cropName: parsed.cropName || "Unknown Crop",
      diseaseName: parsed.diseaseName || "Leaf Diagnosis",
      confidence: Math.min(99, Math.max(1, Math.round(parsed.confidence || 85))),
      severity:
        parsed.severity === "Low" ||
        parsed.severity === "Moderate" ||
        parsed.severity === "Critical"
          ? parsed.severity
          : "Moderate",
      isHealthy: Boolean(parsed.isHealthy),
      summary: parsed.summary || "",
      symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
      organicTreatment: Array.isArray(parsed.organicTreatment)
        ? parsed.organicTreatment
        : [],
      chemicalTreatment: {
        steps: Array.isArray(parsed.chemicalTreatment?.steps)
          ? parsed.chemicalTreatment.steps
          : [],
        caution:
          parsed.chemicalTreatment?.caution ||
          "Follow label dosage instructions and wear protective gear.",
      },
      preventionSteps: Array.isArray(parsed.preventionSteps)
        ? parsed.preventionSteps
        : [],
    };

    return NextResponse.json(report);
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

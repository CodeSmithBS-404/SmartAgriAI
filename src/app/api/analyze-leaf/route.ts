import { NextRequest, NextResponse } from "next/server";
import {
  formatGeminiErrorMessage,
  GeminiBusyError,
  generateWithGeminiFallback,
} from "@/lib/gemini";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { ConditionType, DiagnosisReport, Language } from "@/lib/types";

const LANG_NAMES: Record<Language, string> = {
  en: "English",
  hi: "Hindi",
  bn: "Bengali",
};

const VALID_CONDITIONS: ConditionType[] = [
  "Healthy",
  "Fungal/Bacterial/Viral Disease",
  "Pest Infestation",
  "Nutrient Deficiency",
  "Environmental/Abiotic Stress",
];

interface RawGeminiLeafPayload {
  is_plant?: boolean;
  detected_object?: string;
  non_plant_message?: string;
  crop_name?: string;
  condition_type?: string;
  diagnosis?: string;
  confidence_score?: number;
  severity?: string;
  summary?: string;
  visual_symptoms?: string[];
  organic_treatment?: string[];
  chemical_treatment?:
    | string
    | string[]
    | { steps?: string[]; caution?: string };
  prevention_tips?: string[];
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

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
      { error: "Missing leaf image data. Please upload or capture a leaf photo." },
      { status: 400 }
    );
  }

  const language: Language =
    body.language === "hi" || body.language === "bn" ? body.language : "en";

  try {
    const prompt = `You are a senior plant pathologist and precision agronomist. Perform a multi-stage visual inspection of this uploaded image.

Stage 1 — Object & Plant Validation:
First determine what is actually shown in the photo. If it is NOT a plant, crop leaf, stem, fruit, soil, or agricultural pest (for example, if it is a person's face, selfie, hand, keyboard, desk, vehicle, document, or random object), return valid JSON with:
- "is_plant": false
- "detected_object": "<what it is, e.g., a person's face>"
- "non_plant_message": "This looks like <detected_object>, not a plant leaf. Please upload a clear photo of a crop leaf for diagnosis." (written in ${LANG_NAMES[language]})
- Set "crop_name": "", "condition_type": "Healthy", "diagnosis": "", "confidence_score": 0, "severity": "Low", "summary": "", "visual_symptoms": [], "organic_treatment": [], "chemical_treatment": {"steps": [], "caution": ""}, "prevention_tips": [].

Stage 2 — Deep Agronomic Identification (when "is_plant" is true):
Inspect spots, lesions, chlorosis, fungal mycelium, pest damage, or abiotic burn carefully and return strict JSON (no markdown fences) matching this exact schema:
{
  "is_plant": boolean,
  "detected_object": "string (object name if is_plant is false, otherwise empty string)",
  "non_plant_message": "string (empty string if is_plant is true)",
  "crop_name": "Common Name (Scientific name), e.g. Tomato (Solanum lycopersicum)",
  "condition_type": "Healthy" | "Fungal/Bacterial/Viral Disease" | "Pest Infestation" | "Nutrient Deficiency" | "Environmental/Abiotic Stress",
  "diagnosis": "Exact name of the disease, pest, or nutrient deficiency, or Healthy Plant",
  "confidence_score": number (0 to 100),
  "severity": "Low" | "Moderate" | "Critical",
  "summary": "1-2 concise diagnostic sentences",
  "visual_symptoms": ["2-3 specific visual cues observed on the leaf"],
  "organic_treatment": ["2-3 practical organic or home-remedy steps"],
  "chemical_treatment": {
    "steps": ["1-2 specific active ingredients / fungicides / pesticides with safe application guidance"],
    "caution": "Safety, PPE, rain-window, and pre-harvest interval advice"
  },
  "prevention_tips": ["2-3 actionable steps to prevent spread to nearby crops"]
}

Write all human-readable descriptions, diagnoses, symptoms, and treatments in ${LANG_NAMES[language]}. Keep "condition_type" and "severity" strictly to the allowed English enum strings above.`;

    const { response } = await generateWithGeminiFallback(apiKey, {
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: body.mimeType || "image/jpeg",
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

    const rawText = stripJsonFences(response.text || "");
    if (!rawText) {
      return NextResponse.json(
        { error: "AI returned an empty diagnosis response. Please retry." },
        { status: 502 }
      );
    }

    let parsed: RawGeminiLeafPayload;
    try {
      parsed = JSON.parse(rawText) as RawGeminiLeafPayload;
    } catch {
      console.warn("[analyze-leaf] Unparseable Gemini text:", rawText.slice(0, 180));
      return NextResponse.json(
        { error: "AI returned an unreadable response. Please retry with a clear leaf photo." },
        { status: 502 }
      );
    }

    const isPlant = parsed.is_plant !== false;
    const detectedObject = parsed.detected_object?.trim() || "a non-plant object";
    const nonPlantMessage =
      parsed.non_plant_message?.trim() ||
      `This looks like ${detectedObject}, not a plant leaf. Please upload a clear photo of a crop leaf for diagnosis.`;

    const matchedCondition = VALID_CONDITIONS.find(
      (c) => c.toLowerCase() === (parsed.condition_type || "").toLowerCase()
    );
    const conditionType: ConditionType = matchedCondition || "Healthy";
    const isHealthy = conditionType === "Healthy";

    let chemSteps: string[] = [];
    let chemCaution =
      "Follow label dosage instructions, wear protective gloves/mask, and avoid spraying before rain.";
    if (typeof parsed.chemical_treatment === "string") {
      chemSteps = [parsed.chemical_treatment];
    } else if (Array.isArray(parsed.chemical_treatment)) {
      chemSteps = parsed.chemical_treatment.map(String);
    } else if (parsed.chemical_treatment && typeof parsed.chemical_treatment === "object") {
      chemSteps = Array.isArray(parsed.chemical_treatment.steps)
        ? parsed.chemical_treatment.steps
        : [];
      if (parsed.chemical_treatment.caution) {
        chemCaution = parsed.chemical_treatment.caution;
      }
    }

    const severity =
      parsed.severity === "Low" ||
      parsed.severity === "Moderate" ||
      parsed.severity === "Critical"
        ? parsed.severity
        : isHealthy
          ? "Low"
          : "Moderate";

    const report: DiagnosisReport = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      imageDataUrl: body.imageDataUrl || "",
      isPlant,
      detectedObject: isPlant ? undefined : detectedObject,
      nonPlantMessage: isPlant ? undefined : nonPlantMessage,
      cropName: parsed.crop_name || "Crop Leaf",
      conditionType,
      diseaseName: parsed.diagnosis || (isHealthy ? "Healthy Plant" : "Leaf Condition"),
      confidence: Math.min(
        99,
        Math.max(1, Math.round(parsed.confidence_score ?? 85))
      ),
      severity,
      isHealthy,
      summary: parsed.summary || "",
      symptoms: Array.isArray(parsed.visual_symptoms)
        ? parsed.visual_symptoms
        : [],
      organicTreatment: Array.isArray(parsed.organic_treatment)
        ? parsed.organic_treatment
        : [],
      chemicalTreatment: {
        steps: chemSteps,
        caution: chemCaution,
      },
      preventionSteps: Array.isArray(parsed.prevention_tips)
        ? parsed.prevention_tips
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

import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  MAX_PROMPT_CHARS,
  RATE_LIMIT_TRANSLATE_MANDI,
  rateLimitResponse,
} from "@/lib/apiSecurity";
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
import type {
  CropAdvisorResult,
  DiagnosisReport,
  MarketAdviceResult,
} from "@/lib/types";

interface TranslateMessageItem {
  id: string;
  text: string;
}

interface TranslateLeafPayload {
  detectedObject?: string;
  nonPlantMessage?: string;
  cropName?: string;
  diseaseName?: string;
  summary?: string;
  symptoms?: string[];
  organicTreatment?: string[];
  chemicalTreatment?: {
    steps?: string[];
    caution?: string;
  };
  preventionSteps?: string[];
}

interface TranslateCropPayload {
  summary?: string;
  recommendations?: Array<{
    crop?: string;
    expectedYieldPerAcre?: string;
    estimatedNetProfitPerAcre?: string;
    reason?: string;
  }>;
  fertilizerSchedule?: Array<{
    stage?: string;
    timing?: string;
    fertilizer?: string;
    dosage?: string;
    purpose?: string;
  }>;
  soilAmendments?: string[];
}

interface TranslateMarketPayload {
  headline?: string;
  reasoning?: {
    seasonalTrend?: string;
    perishabilityRisk?: string;
    weatherImpact?: string;
  };
  storedPeriodLabel?: string;
  storageConditions?: {
    temperatureC?: string;
    relativeHumidityPercent?: string;
    maxShelfLife?: string;
    tips?: string[];
  };
}

export async function POST(request: NextRequest) {
  const { user, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const rl = checkRateLimit(
    `translate:doc:${user.id}`,
    RATE_LIMIT_TRANSLATE_MANDI
  );
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is missing. Add it to .env.local to translate." },
      { status: 500 }
    );
  }

  let body: {
    messages?: TranslateMessageItem[];
    targetLanguage?: string;
    kind?: "leaf-report" | "crop-advice" | "market-advice";
    payload?: DiagnosisReport | CropAdvisorResult | MarketAdviceResult;
    language?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { code: language, targetLanguage } = resolveLanguage(
    body.targetLanguage ?? body.language
  );

  try {
    // 1. Batch chat message translation: { messages: { id, text }[], targetLanguage }
    if (Array.isArray(body.messages)) {
      const items = body.messages
        .filter(
          (m): m is TranslateMessageItem =>
            Boolean(m) && typeof m.id === "string" && typeof m.text === "string"
        )
        .slice(0, 24)
        .map((m) => ({
          id: m.id.slice(0, 80),
          text: m.text.slice(0, MAX_PROMPT_CHARS),
        }));

      if (items.length === 0) {
        return NextResponse.json({ translations: {} });
      }

      const languageRule = buildCriticalLanguageRule(targetLanguage, {
        fields: "every translated message string inside the translations map",
        enumNote:
          'Keep the top-level key "translations" and every message id key exact and unchanged. Preserve Markdown formatting (headings, bullet points, bold text, numbered lists, and tables) and accurate agricultural terminology.',
      });

      const prompt = `${languageRule}

Translate each agricultural chat message below into ${targetLanguage}.
Return strictly valid JSON (no markdown code fences) in this exact format:
{
  "translations": {
    "<id>": "<translated message text in ${targetLanguage}>"
  }
}

Messages to translate:
${JSON.stringify(items)}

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
      };
      const rawMap = parsed.translations ?? {};

      const translations: Record<string, string> = {};
      for (const item of items) {
        const translated = rawMap[item.id];
        translations[item.id] =
          typeof translated === "string" && translated.trim()
            ? translated
            : item.text;
      }

      return NextResponse.json({ translations });
    }

    // 2. Structured Leaf Report or Crop Advice translation
    if (!body.kind || !body.payload) {
      return NextResponse.json(
        { error: "Missing messages or translation payload." },
        { status: 400 }
      );
    }

    if (body.kind === "leaf-report") {
      const report = body.payload as DiagnosisReport;
      const sourceTextFields: TranslateLeafPayload = {
        detectedObject: report.detectedObject ?? "",
        nonPlantMessage: report.nonPlantMessage ?? "",
        cropName: report.cropName,
        diseaseName: report.diseaseName,
        summary: report.summary,
        symptoms: report.symptoms,
        organicTreatment: report.organicTreatment,
        chemicalTreatment: report.chemicalTreatment,
        preventionSteps: report.preventionSteps,
      };

      const languageRule = buildCriticalLanguageRule(targetLanguage, {
        fields: "every string value and array item in the JSON object",
        enumNote: "Keep all JSON property keys exactly identical in English.",
      });

      const prompt = `${languageRule}

Translate every human-readable agricultural string value in this JSON object into ${targetLanguage}, keeping the exact same JSON structure and array lengths. Do not omit or merge items.

Source JSON:
${JSON.stringify(sourceTextFields)}

${languageRule}`;

      const { response } = await generateWithGeminiFallback(apiKey, {
        contents: prompt,
        config: {
          systemInstruction: languageRule,
          responseMimeType: "application/json",
        },
      });

      const raw = stripJsonFences(response.text || "");
      const translated = JSON.parse(raw) as TranslateLeafPayload;

      const updated: DiagnosisReport = {
        ...report,
        language,
        detectedObject: report.isPlant
          ? undefined
          : translated.detectedObject || report.detectedObject,
        nonPlantMessage: report.isPlant
          ? undefined
          : translated.nonPlantMessage || report.nonPlantMessage,
        cropName: translated.cropName || report.cropName,
        diseaseName: translated.diseaseName || report.diseaseName,
        summary: translated.summary ?? report.summary,
        symptoms: Array.isArray(translated.symptoms)
          ? translated.symptoms
          : report.symptoms,
        organicTreatment: Array.isArray(translated.organicTreatment)
          ? translated.organicTreatment
          : report.organicTreatment,
        chemicalTreatment: {
          steps: Array.isArray(translated.chemicalTreatment?.steps)
            ? translated.chemicalTreatment.steps
            : report.chemicalTreatment.steps,
          caution:
            translated.chemicalTreatment?.caution ||
            report.chemicalTreatment.caution,
        },
        preventionSteps: Array.isArray(translated.preventionSteps)
          ? translated.preventionSteps
          : report.preventionSteps,
      };

      return NextResponse.json(updated);
    }

    if (body.kind === "crop-advice") {
      const plan = body.payload as CropAdvisorResult;
      const sourceTextFields: TranslateCropPayload = {
        summary: plan.summary,
        recommendations: plan.recommendations.map((rec) => ({
          crop: rec.crop,
          expectedYieldPerAcre: rec.expectedYieldPerAcre,
          estimatedNetProfitPerAcre: rec.estimatedNetProfitPerAcre,
          reason: rec.reason,
        })),
        fertilizerSchedule: plan.fertilizerSchedule.map((step) => ({
          stage: step.stage,
          timing: step.timing,
          fertilizer: step.fertilizer,
          dosage: step.dosage,
          purpose: step.purpose,
        })),
        soilAmendments: plan.soilAmendments,
      };

      const languageRule = buildCriticalLanguageRule(targetLanguage, {
        fields: "every string value and array item in the JSON object",
        enumNote: "Keep all JSON property keys exactly identical in English.",
      });

      const prompt = `${languageRule}

Translate every human-readable agricultural string value in this JSON object into ${targetLanguage}, keeping the exact same JSON structure and array lengths. Keep ₹ currency numbers accurate.

Source JSON:
${JSON.stringify(sourceTextFields)}

${languageRule}`;

      const { response } = await generateWithGeminiFallback(apiKey, {
        contents: prompt,
        config: {
          systemInstruction: languageRule,
          responseMimeType: "application/json",
        },
      });

      const raw = stripJsonFences(response.text || "");
      const translated = JSON.parse(raw) as TranslateCropPayload;

      const updated: CropAdvisorResult = {
        ...plan,
        language,
        summary: translated.summary ?? plan.summary,
        recommendations: plan.recommendations.map((rec, idx) => {
          const tr = translated.recommendations?.[idx];
          return {
            ...rec,
            crop: tr?.crop || rec.crop,
            expectedYieldPerAcre:
              tr?.expectedYieldPerAcre || rec.expectedYieldPerAcre,
            estimatedNetProfitPerAcre:
              tr?.estimatedNetProfitPerAcre || rec.estimatedNetProfitPerAcre,
            reason: tr?.reason || rec.reason,
          };
        }),
        fertilizerSchedule: plan.fertilizerSchedule.map((step, idx) => {
          const tr = translated.fertilizerSchedule?.[idx];
          return {
            stage: tr?.stage || step.stage,
            timing: tr?.timing || step.timing,
            fertilizer: tr?.fertilizer || step.fertilizer,
            dosage: tr?.dosage || step.dosage,
            purpose: tr?.purpose || step.purpose,
          };
        }),
        soilAmendments: Array.isArray(translated.soilAmendments)
          ? translated.soilAmendments
          : plan.soilAmendments,
      };

      return NextResponse.json(updated);
    }

    if (body.kind === "market-advice") {
      const advice = body.payload as MarketAdviceResult;
      const sourceTextFields: TranslateMarketPayload = {
        headline: advice.headline,
        reasoning: advice.reasoning,
        storedPeriodLabel: advice.profitComparison.storedPeriodLabel,
        storageConditions: advice.storageConditions,
      };

      const languageRule = buildCriticalLanguageRule(targetLanguage, {
        fields: "every string value and array item in the JSON object",
        enumNote: "Keep all JSON property keys exactly identical in English.",
      });

      const prompt = `${languageRule}

Translate every human-readable agricultural string value in this JSON object into ${targetLanguage}, keeping the exact same JSON structure and array lengths.

Source JSON:
${JSON.stringify(sourceTextFields)}

${languageRule}`;

      const { response } = await generateWithGeminiFallback(apiKey, {
        contents: prompt,
        config: {
          systemInstruction: languageRule,
          responseMimeType: "application/json",
        },
      });

      const raw = stripJsonFences(response.text || "");
      const translated = JSON.parse(raw) as TranslateMarketPayload;

      const updated: MarketAdviceResult = {
        ...advice,
        language,
        headline: translated.headline || advice.headline,
        reasoning: {
          seasonalTrend:
            translated.reasoning?.seasonalTrend ||
            advice.reasoning.seasonalTrend,
          perishabilityRisk:
            translated.reasoning?.perishabilityRisk ||
            advice.reasoning.perishabilityRisk,
          weatherImpact:
            translated.reasoning?.weatherImpact ||
            advice.reasoning.weatherImpact,
        },
        profitComparison: {
          ...advice.profitComparison,
          storedPeriodLabel:
            translated.storedPeriodLabel ||
            advice.profitComparison.storedPeriodLabel,
        },
        storageConditions: {
          temperatureC:
            translated.storageConditions?.temperatureC ||
            advice.storageConditions.temperatureC,
          relativeHumidityPercent:
            translated.storageConditions?.relativeHumidityPercent ||
            advice.storageConditions.relativeHumidityPercent,
          maxShelfLife:
            translated.storageConditions?.maxShelfLife ||
            advice.storageConditions.maxShelfLife,
          tips: Array.isArray(translated.storageConditions?.tips)
            ? translated.storageConditions.tips
            : advice.storageConditions.tips,
        },
      };

      return NextResponse.json(updated);
    }

    return NextResponse.json(
      { error: "Unsupported translation kind." },
      { status: 400 }
    );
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

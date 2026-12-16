import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMIT_AI,
  rateLimitResponse,
  sanitizeSearchQuery,
  validateLeafImagePayload,
} from "@/lib/apiSecurity";
import { uploadLeafScanWithMeta } from "@/lib/cloudinary";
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
import type { ConditionType, DiagnosisReport, Language } from "@/lib/types";

const LEAF_FALLBACKS: Record<
  Language,
  {
    nonPlantObject: string;
    nonPlantMessage: (obj: string) => string;
    cropName: string;
    healthyDiagnosis: string;
    defaultDiagnosis: string;
    chemCaution: string;
  }
> = {
  en: {
    nonPlantObject: "a non-plant object",
    nonPlantMessage: (obj) =>
      `This looks like ${obj}, not a plant leaf. Please upload a clear photo of a crop leaf for diagnosis.`,
    cropName: "Crop Leaf",
    healthyDiagnosis: "Healthy Plant",
    defaultDiagnosis: "Leaf Condition",
    chemCaution:
      "Follow label dosage instructions, wear protective gloves/mask, and avoid spraying before rain.",
  },
  hi: {
    nonPlantObject: "गैर-पौधा वस्तु",
    nonPlantMessage: (obj) =>
      `यह ${obj} जैसा दिखता है, किसी फसल की पत्ती नहीं। कृपया रोग जांच के लिए फसल की पत्ती की स्पष्ट फोटो अपलोड करें।`,
    cropName: "फसल की पत्ती",
    healthyDiagnosis: "स्वस्थ पौधा",
    defaultDiagnosis: "पत्ती की स्थिति",
    chemCaution:
      "लेबल पर दिए गए निर्देशों और मात्रा का पालन करें, दस्ताने/मास्क पहनें, और बारिश से पहले छिड़काव न करें।",
  },
  bn: {
    nonPlantObject: "অ-উদ্ভিদ বস্তু",
    nonPlantMessage: (obj) =>
      `এটি ${obj}-এর মতো দেখাচ্ছে, কোনো ফসলের পাতা নয়। রোগ নির্ণয়ের জন্য অনুগ্রহ করে ফসলের পাতার পরিষ্কার ছবি আপলোড করুন।`,
    cropName: "ফসলের পাতা",
    healthyDiagnosis: "সুস্থ গাছ",
    defaultDiagnosis: "পাতার অবস্থা",
    chemCaution:
      "লেবেলের মাত্রা ও নির্দেশিকা মেনে চলুন, গ্লাভস ও মাস্ক পরুন এবং বৃষ্টির আগে স্প্রে করবেন না।",
  },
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
  organic_details?: {
    active_agent?: string;
    dosage_per_liter?: string;
    dosage_per_acre?: string;
    interval?: string;
    safety_note?: string;
  };
  chemical_treatment?:
    | string
    | string[]
    | {
        steps?: string[];
        caution?: string;
        active_agent?: string;
        dosage_per_liter?: string;
        dosage_per_acre?: string;
        interval?: string;
        phi_warning?: string;
      };
  prevention_tips?: string[];
}

function safeParseLeafJson(raw: string): RawGeminiLeafPayload | null {
  try {
    return JSON.parse(raw) as RawGeminiLeafPayload;
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1)) as RawGeminiLeafPayload;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(request: NextRequest) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      )
    );
  }

  const rl = checkRateLimit(`ai:leaf:${user.id}`, RATE_LIMIT_AI);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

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
    thumbnailDataUrl?: string;
    rasterBase64?: string;
    mimeType?: string;
    language?: string;
    cropHint?: string;
    affectedPart?: string;
    clarityStatus?: "good" | "lowLight" | "blurry";
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const validatedImg = validateLeafImagePayload(
    body.rasterBase64,
    body.mimeType
  );
  if (!validatedImg.ok) {
    return NextResponse.json(
      { error: validatedImg.error },
      { status: validatedImg.status }
    );
  }

  const { code: language, targetLanguage } = resolveLanguage(body.language);
  const fallbacks = LEAF_FALLBACKS[language];
  const languageRule = buildCriticalLanguageRule(targetLanguage, {
    fields:
      "detected_object, non_plant_message, crop_name, diagnosis, summary, visual_symptoms, organic_treatment, chemical_treatment.steps, chemical_treatment.caution, and prevention_tips",
    enumNote:
      'Keep ONLY the JSON property keys and the two fixed enum values ("condition_type" and "severity") in English so the frontend UI does not break.',
  });

  const cropHint = sanitizeSearchQuery(body.cropHint, 48);
  const affectedPart = sanitizeSearchQuery(body.affectedPart, 24);
  const farmerHintContext =
    cropHint || affectedPart
      ? `\nFarmer Context Hint (use to narrow down identification if visually consistent): Expected Crop = ${cropHint || "Auto-Detect"}; Affected Plant Part = ${affectedPart || "Leaf"}.\n`
      : "";

  try {
    const prompt = `${languageRule}

Respond exclusively in ${targetLanguage}. Do not switch or mix languages unless the user explicitly asks.
You are a senior plant pathologist and precision agronomist. Perform a multi-stage visual inspection of this uploaded image.${farmerHintContext}

Stage 1 — Object & Plant Validation:
First determine what is actually shown in the photo. If it is NOT a plant, crop leaf, stem, fruit, soil, or agricultural pest (for example, a person's face, hand, desk, vehicle, or document), return valid JSON with:
- "is_plant": false
- "detected_object": "<name of the non-plant object, written in ${targetLanguage}>"
- "non_plant_message": "<clear 1-2 sentence message explaining what was detected and asking the user to upload a clear crop leaf photo, written strictly in ${targetLanguage}>"
- Set "crop_name": "", "condition_type": "Healthy", "diagnosis": "", "confidence_score": 0, "severity": "Low", "summary": "", "visual_symptoms": [], "organic_treatment": [], "chemical_treatment": {"steps": [], "caution": ""}, "prevention_tips": [].

Stage 2 — Deep Agronomic Identification (when "is_plant" is true):
Inspect spots, lesions, chlorosis, fungal mycelium, pest damage, or abiotic burn carefully and return strict JSON (no markdown fences) matching this exact schema:
{
  "is_plant": boolean,
  "detected_object": "string (empty string if is_plant is true)",
  "non_plant_message": "string (empty string if is_plant is true)",
  "crop_name": "string (common crop name in ${targetLanguage}, optionally followed by scientific name in parentheses)",
  "condition_type": "Healthy" | "Fungal/Bacterial/Viral Disease" | "Pest Infestation" | "Nutrient Deficiency" | "Environmental/Abiotic Stress",
  "diagnosis": "string (exact disease, pest, deficiency, or healthy plant name in ${targetLanguage})",
  "confidence_score": number (0 to 100),
  "severity": "Low" | "Moderate" | "Critical",
  "summary": "string (1-2 concise diagnostic sentences in ${targetLanguage})",
  "visual_symptoms": ["2-3 specific visual cues observed on the leaf, written in ${targetLanguage}"],
  "organic_treatment": ["2-3 practical organic or bio-agent treatment steps, written in ${targetLanguage}"],
  "organic_details": {
    "active_agent": "string (bio-agent or botanical extract name, e.g. Neem Oil 1500 ppm / Trichoderma, written in ${targetLanguage})",
    "dosage_per_liter": "string (e.g. 3–5 ml/L water, written in ${targetLanguage})",
    "dosage_per_acre": "string (e.g. 600–800 ml/acre in 200 L water, written in ${targetLanguage})",
    "interval": "string (e.g. Every 7–10 days, written in ${targetLanguage})",
    "safety_note": "string (safe harvest/pollinator window in ${targetLanguage})"
  },
  "chemical_treatment": {
    "active_agent": "string (exact recommended fungicide/bactericide/insecticide molecule in ${targetLanguage})",
    "dosage_per_liter": "string (exact ml or g per liter of water in ${targetLanguage})",
    "dosage_per_acre": "string (exact dosage per acre in 150-200 L water in ${targetLanguage})",
    "interval": "string (application interval, e.g. Repeat after 10–14 days if needed, written in ${targetLanguage})",
    "phi_warning": "string (Pre-Harvest Interval PHI days & PPE warning in ${targetLanguage})",
    "steps": ["1-2 specific active ingredients / fungicides / pesticides with safe application guidance, written in ${targetLanguage}"],
    "caution": "string (safety, PPE, rain-window, and pre-harvest interval advice in ${targetLanguage})"
  },
  "prevention_tips": ["2-3 actionable steps to prevent spread to nearby crops, written in ${targetLanguage}"]
}

${languageRule}`;

    const { response } = await generateWithGeminiFallback(
      apiKey,
      {
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: validatedImg.mimeType,
                  data: validatedImg.base64,
                },
              },
            ],
          },
        ],
        config: {
          systemInstruction: languageRule,
          responseMimeType: "application/json",
          temperature: 0.2,
          maxOutputTokens: 2048,
        },
      },
      { fallbackOnModelError: true }
    );

    const rawText = stripJsonFences(response.text || "");
    if (!rawText) {
      return NextResponse.json(
        { error: "AI returned an empty diagnosis response. Please retry." },
        { status: 502 }
      );
    }

    const parsed = safeParseLeafJson(rawText);
    if (!parsed) {
      console.warn("[analyze-leaf] Unparseable Gemini text:", rawText.slice(0, 180));
      return NextResponse.json(
        { error: "AI returned an unreadable response. Please retry with a clear leaf photo." },
        { status: 502 }
      );
    }

    const isPlant = parsed.is_plant !== false;
    const detectedObject =
      parsed.detected_object?.trim() || fallbacks.nonPlantObject;
    const nonPlantMessage =
      parsed.non_plant_message?.trim() ||
      fallbacks.nonPlantMessage(detectedObject);

    const matchedCondition = VALID_CONDITIONS.find(
      (c) => c.toLowerCase() === (parsed.condition_type || "").toLowerCase()
    );
    const conditionType: ConditionType = matchedCondition || "Healthy";
    const isHealthy = conditionType === "Healthy";

    let chemSteps: string[] = [];
    let chemCaution = fallbacks.chemCaution;
    let chemActiveAgent: string | undefined;
    let chemDosageLiter: string | undefined;
    let chemDosageAcre: string | undefined;
    let chemInterval: string | undefined;
    let chemPhiWarning: string | undefined;

    if (typeof parsed.chemical_treatment === "string") {
      chemSteps = [parsed.chemical_treatment];
    } else if (Array.isArray(parsed.chemical_treatment)) {
      chemSteps = parsed.chemical_treatment.map(String);
    } else if (parsed.chemical_treatment && typeof parsed.chemical_treatment === "object") {
      chemSteps = Array.isArray(parsed.chemical_treatment.steps)
        ? parsed.chemical_treatment.steps.map(String)
        : [];
      if (parsed.chemical_treatment.caution) {
        chemCaution = String(parsed.chemical_treatment.caution);
      }
      if (parsed.chemical_treatment.active_agent) {
        chemActiveAgent = String(parsed.chemical_treatment.active_agent);
      }
      if (parsed.chemical_treatment.dosage_per_liter) {
        chemDosageLiter = String(parsed.chemical_treatment.dosage_per_liter);
      }
      if (parsed.chemical_treatment.dosage_per_acre) {
        chemDosageAcre = String(parsed.chemical_treatment.dosage_per_acre);
      }
      if (parsed.chemical_treatment.interval) {
        chemInterval = String(parsed.chemical_treatment.interval);
      }
      if (parsed.chemical_treatment.phi_warning) {
        chemPhiWarning = String(parsed.chemical_treatment.phi_warning);
      }
    }

    const organicDetails =
      parsed.organic_details && typeof parsed.organic_details === "object"
        ? {
            activeAgent: parsed.organic_details.active_agent
              ? String(parsed.organic_details.active_agent)
              : undefined,
            dosagePerLiter: parsed.organic_details.dosage_per_liter
              ? String(parsed.organic_details.dosage_per_liter)
              : undefined,
            dosagePerAcre: parsed.organic_details.dosage_per_acre
              ? String(parsed.organic_details.dosage_per_acre)
              : undefined,
            interval: parsed.organic_details.interval
              ? String(parsed.organic_details.interval)
              : undefined,
            safetyNote: parsed.organic_details.safety_note
              ? String(parsed.organic_details.safety_note)
              : undefined,
          }
        : undefined;

    const severity =
      parsed.severity === "Low" ||
      parsed.severity === "Moderate" ||
      parsed.severity === "Critical"
        ? parsed.severity
        : isHealthy
          ? "Low"
          : "Moderate";

    const scanId = createSafeUUID();
    const timestamp = new Date().toISOString();
    let persistedImageUrl = body.imageDataUrl || "";
    let persistedThumbUrl = body.thumbnailDataUrl || persistedImageUrl;
    let cloudinaryPublicId: string | undefined;
    let savedToHistory = false;
    let saveError: string | undefined;

    if (isPlant) {
      const safeImageDataUrl =
        typeof body.imageDataUrl === "string" &&
        /^data:image\/(jpeg|png|webp);base64,/i.test(body.imageDataUrl.trim())
          ? body.imageDataUrl.trim()
          : "";
      const uploadSource =
        safeImageDataUrl ||
        `data:${validatedImg.mimeType};base64,${validatedImg.base64}`;
      const cloudRes = await uploadLeafScanWithMeta(uploadSource, scanId);
      if (cloudRes) {
        persistedImageUrl = cloudRes.secureUrl;
        persistedThumbUrl = cloudRes.thumbnailUrl;
        cloudinaryPublicId = cloudRes.publicId;
      }
    }

    const resolvedCropName = parsed.crop_name || fallbacks.cropName;
    const resolvedDiseaseName =
      parsed.diagnosis ||
      (isHealthy ? fallbacks.healthyDiagnosis : fallbacks.defaultDiagnosis);

    const report: DiagnosisReport & {
      saveError?: string;
      record?: DiagnosisReport;
    } = {
      id: scanId,
      timestamp,
      updatedAt: timestamp,
      title: `${resolvedCropName} — ${resolvedDiseaseName}`.slice(0, 80),
      language,
      imageDataUrl: persistedImageUrl,
      thumbnailUrl: persistedThumbUrl,
      cloudinaryPublicId,
      clarityStatus: body.clarityStatus,
      affectedPart: affectedPart || "leaf",
      pinned: false,
      isPlant,
      detectedObject: isPlant ? undefined : detectedObject,
      nonPlantMessage: isPlant ? undefined : nonPlantMessage,
      cropName: resolvedCropName,
      conditionType,
      diseaseName: resolvedDiseaseName,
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
        ? parsed.organic_treatment.map(String)
        : [],
      organicDetails,
      chemicalTreatment: {
        steps: chemSteps,
        caution: chemCaution,
        activeAgent: chemActiveAgent,
        dosagePerLiter: chemDosageLiter,
        dosagePerAcre: chemDosageAcre,
        interval: chemInterval,
        phiWarning: chemPhiWarning,
      },
      preventionSteps: Array.isArray(parsed.prevention_tips)
        ? parsed.prevention_tips.map(String)
        : [],
    };

    if (isPlant) {
      const corePayload = {
        id: report.id,
        user_id: user.id,
        crop_name: report.cropName,
        disease_detected: report.diseaseName,
        confidence: report.confidence,
        severity: report.severity,
        is_healthy: report.isHealthy,
        summary: report.summary,
        symptoms: report.symptoms,
        treatment_plan: {
          title: report.title,
            conditionType: report.conditionType,
            organicTreatment: report.organicTreatment,
            organicDetails: report.organicDetails,
            chemicalTreatment: report.chemicalTreatment,
            preventionSteps: report.preventionSteps,
          language,
          cloudinaryPublicId,
          thumbnailUrl: persistedThumbUrl.startsWith("https://")
            ? persistedThumbUrl
            : undefined,
          clarityStatus: body.clarityStatus || undefined,
          cropHint: cropHint || undefined,
          affectedPart: affectedPart || "leaf",
          pinned: false,
        },
        image_data_url: persistedImageUrl,
        created_at: report.timestamp,
      };

      const extendedPayload = {
        ...corePayload,
        title: report.title,
        affected_part: report.affectedPart || "leaf",
        thumbnail_url: persistedThumbUrl,
        cloudinary_public_id: cloudinaryPublicId || null,
        clarity_status: body.clarityStatus || null,
        pinned: false,
        language,
        updated_at: report.timestamp,
      };

      let { error: dbError } = await supabase
        .from("scan_history")
        .upsert(extendedPayload);

      if (
        dbError &&
        (dbError.code === "42703" ||
          dbError.code === "PGRST204" ||
          (dbError.message || "").toLowerCase().includes("column"))
      ) {
        console.warn("[analyze-leaf] Extended columns unavailable, falling back to core scan_history columns:", {
          code: dbError.code,
          message: dbError.message,
        });
        const retryCore = await supabase
          .from("scan_history")
          .upsert(corePayload);
        dbError = retryCore.error;
      }

      if (dbError) {
        console.error("[analyze-leaf] scan_history upsert failed:", {
          userId: user.id,
          scanId: report.id,
          code: dbError.code,
          message: dbError.message,
        });
        // Retry with smaller thumbnail/empty image_data_url if DB hit payload limit on inline base64
        if (persistedImageUrl.startsWith("data:")) {
          const compactImg =
            persistedThumbUrl && persistedThumbUrl.length < 75000
              ? persistedThumbUrl
              : "";
          const retrySmall = await supabase.from("scan_history").upsert({
            ...corePayload,
            image_data_url: compactImg,
          });
          if (!retrySmall.error) {
            savedToHistory = true;
          } else {
            saveError = `${retrySmall.error.message} (${retrySmall.error.code ?? "db_error"})`;
          }
        } else {
          saveError = `${dbError.message} (${dbError.code ?? "db_error"})`;
        }
      } else {
        savedToHistory = true;
      }
    }

    report.savedToHistory = savedToHistory;
    report.savedToCloud = savedToHistory;
    if (saveError) {
      report.saveError = saveError;
      report.cloudError = saveError;
    }
    return NextResponse.json({
      ...report,
      record: report,
    });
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

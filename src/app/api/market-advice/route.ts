import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMIT_AI,
  rateLimitResponse,
  sanitizeFiniteNumber,
  sanitizeSearchQuery,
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
import { createSafeUUID } from "@/lib/uuid";
import type {
  MarketAdviceInput,
  MarketAdviceResult,
  MarketAdviceVerdict,
} from "@/lib/types";

const VALID_VERDICTS: MarketAdviceVerdict[] = [
  "Sell Now",
  "Hold in Cold Storage",
  "Split Sale (Sell 50% / Store 50%)",
];

interface RawGeminiMarketAdvice {
  verdict?: string;
  confidence?: number;
  headline?: string;
  reasoning?: {
    seasonalTrend?: string;
    perishabilityRisk?: string;
    weatherImpact?: string;
  };
  profitComparison?: {
    storedPeriodLabel?: string;
    projectedStoredPricePerQuintal?: number;
    storageCostEstimate?: number;
    shrinkageLossPercent?: number;
    projectedStoredNet?: number;
  };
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

  const rl = checkRateLimit(`ai:market:${user.id}`, RATE_LIMIT_AI);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY is missing. Add it to .env.local to run AI post-harvest market advice.",
      },
      { status: 500 }
    );
  }

  let body: {
    input?: MarketAdviceInput;
    locationName?: string;
    weatherSummary?: string;
    language?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const input = body.input;
  const safeCrop = sanitizeSearchQuery(input?.crop, 60);
  if (!input || !safeCrop) {
    return NextResponse.json(
      { error: "Missing crop or harvest details." },
      { status: 400 }
    );
  }

  const quantity = sanitizeFiniteNumber(input.quantityQuintals, 0.1, 100_000) ?? 10;
  const currentPrice =
    sanitizeFiniteNumber(input.currentPricePerQuintal, 1, 1_000_000) ?? 1500;
  const sellNowGross = Math.round(quantity * currentPrice);
  const sellNowNet = sellNowGross;

  const { code: language, targetLanguage } = resolveLanguage(body.language);
  const languageRule = buildCriticalLanguageRule(targetLanguage, {
    fields:
      "headline, reasoning.seasonalTrend, reasoning.perishabilityRisk, reasoning.weatherImpact, profitComparison.storedPeriodLabel, storageConditions.temperatureC, storageConditions.relativeHumidityPercent, storageConditions.maxShelfLife, and storageConditions.tips",
    enumNote:
      'Keep ONLY the JSON property keys and the "verdict" enum ("Sell Now" | "Hold in Cold Storage" | "Split Sale (Sell 50% / Store 50%)") in English so the frontend UI does not break.',
  });

  try {
    const prompt = `${languageRule}

You are a senior Indian agricultural market economist and post-harvest cold-chain specialist.
Analyze this farmer's harvest selling vs. storage decision:
- Crop: ${input.crop}
- Quantity: ${quantity} quintals
- Current Local Mandi Price: ₹${currentPrice} per quintal (Immediate gross value: ₹${sellNowGross})
- Available Storage Access: ${input.storageAccess}
- Farm Location: ${body.locationName || "India"}
- Current Weather Context: ${body.weatherSummary || "Normal seasonal conditions"}

Consider:
1. Crop perishability and whether the farmer actually has "${input.storageAccess}" access.
2. Typical Indian cold storage rent (approx ₹120-₹220 per quintal per month for perishables like Potato/Onion/Fruit, or ₹40-₹80/qtl/month for grains) and moisture/weight-loss shrinkage (3-12% depending on crop and storage type).
3. Seasonal Indian mandi arrival cycles and weather risk.

Return strictly valid JSON (no markdown) matching:
{
  "verdict": "Sell Now" | "Hold in Cold Storage" | "Split Sale (Sell 50% / Store 50%)",
  "confidence": number (60-99),
  "headline": "string (1 crisp recommendation sentence in ${targetLanguage})",
  "reasoning": {
    "seasonalTrend": "string (seasonal arrival & price outlook in ${targetLanguage})",
    "perishabilityRisk": "string (spoilage & storage suitability analysis in ${targetLanguage})",
    "weatherImpact": "string (how current weather affects transport/storage in ${targetLanguage})"
  },
  "profitComparison": {
    "storedPeriodLabel": "string (e.g. 45 days / 60 days written in ${targetLanguage})",
    "projectedStoredPricePerQuintal": number (realistic projected ₹/qtl after storage),
    "storageCostEstimate": number (total ₹ rent + handling for ${quantity} qtl over that period),
    "shrinkageLossPercent": number (realistic % weight loss, e.g. 2 to 12),
    "projectedStoredNet": number (total ₹ net revenue after shrinkage and storage rent)
  },
  "storageConditions": {
    "temperatureC": "string (ideal °C range, e.g. 2–4 °C, written in ${targetLanguage})",
    "relativeHumidityPercent": "string (ideal RH% range, e.g. 90–95%, written in ${targetLanguage})",
    "maxShelfLife": "string (safe storage duration in ${targetLanguage})",
    "tips": ["2-3 practical post-harvest grading, curing, or bagging tips in ${targetLanguage}"]
  }
}

${languageRule}`;

    const { response } = await generateWithGeminiFallback(
      apiKey,
      {
        contents: prompt,
        config: {
          systemInstruction: languageRule,
          responseMimeType: "application/json",
          temperature: 0.3,
          maxOutputTokens: 2048,
        },
      },
      { fallbackOnModelError: true }
    );

    const raw = stripJsonFences(response.text || "");
    if (!raw) {
      return NextResponse.json(
        { error: "AI returned an empty market advice response. Please retry." },
        { status: 502 }
      );
    }

    let parsed: RawGeminiMarketAdvice;
    try {
      parsed = JSON.parse(raw) as RawGeminiMarketAdvice;
    } catch {
      console.warn("[market-advice] Unparseable Gemini text:", raw.slice(0, 180));
      return NextResponse.json(
        { error: "AI returned an unreadable response. Please retry." },
        { status: 502 }
      );
    }

    const matchedVerdict =
      VALID_VERDICTS.find(
        (v) => v.toLowerCase() === (parsed.verdict || "").toLowerCase()
      ) ??
      (input.storageAccess === "None"
        ? "Sell Now"
        : "Split Sale (Sell 50% / Store 50%)");

    const shrinkagePct = Math.min(
      35,
      Math.max(0, Number(parsed.profitComparison?.shrinkageLossPercent ?? 5))
    );
    const projectedPrice = Math.max(
      1,
      Math.round(
        Number(parsed.profitComparison?.projectedStoredPricePerQuintal) ||
          currentPrice * 1.15
      )
    );
    const storageCost = Math.max(
      0,
      Math.round(Number(parsed.profitComparison?.storageCostEstimate) || 0)
    );
    const computedStoredNet = Math.round(
      quantity * (1 - shrinkagePct / 100) * projectedPrice - storageCost
    );
    const projectedStoredNet = Number.isFinite(
      Number(parsed.profitComparison?.projectedStoredNet)
    )
      ? Math.round(Number(parsed.profitComparison?.projectedStoredNet))
      : computedStoredNet;

    const result: MarketAdviceResult = {
      id: createSafeUUID(),
      timestamp: new Date().toISOString(),
      language,
      input: {
        crop: input.crop.trim(),
        quantityQuintals: quantity,
        currentPricePerQuintal: currentPrice,
        storageAccess: input.storageAccess,
      },
      verdict: matchedVerdict,
      confidence: Math.min(99, Math.max(55, Math.round(parsed.confidence ?? 84))),
      headline: parsed.headline?.trim() || "",
      reasoning: {
        seasonalTrend: parsed.reasoning?.seasonalTrend?.trim() || "",
        perishabilityRisk: parsed.reasoning?.perishabilityRisk?.trim() || "",
        weatherImpact: parsed.reasoning?.weatherImpact?.trim() || "",
      },
      profitComparison: {
        sellNowGross,
        sellNowNet,
        storedPeriodLabel:
          parsed.profitComparison?.storedPeriodLabel?.trim() || "45 days",
        projectedStoredPricePerQuintal: projectedPrice,
        storageCostEstimate: storageCost,
        shrinkageLossPercent: shrinkagePct,
        projectedStoredNet,
        netDifference: projectedStoredNet - sellNowNet,
      },
      storageConditions: {
        temperatureC: parsed.storageConditions?.temperatureC?.trim() || "4–8 °C",
        relativeHumidityPercent:
          parsed.storageConditions?.relativeHumidityPercent?.trim() || "85–90%",
        maxShelfLife:
          parsed.storageConditions?.maxShelfLife?.trim() || "30–60 days",
        tips: Array.isArray(parsed.storageConditions?.tips)
          ? parsed.storageConditions.tips.map(String)
          : [],
      },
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

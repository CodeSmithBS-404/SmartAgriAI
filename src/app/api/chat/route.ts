import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  MAX_PROMPT_CHARS,
  RATE_LIMIT_AI,
  rateLimitResponse,
  sanitizeSearchQuery,
} from "@/lib/apiSecurity";
import {
  isRateIntentMessage,
  parseCropPlaceQuery,
} from "@/lib/cropPlaceParser";
import {
  formatGeminiErrorMessage,
  GeminiBusyError,
  generateWithGeminiFallback,
} from "@/lib/gemini";
import { buildCriticalLanguageRule, resolveLanguage } from "@/lib/language";
import {
  lookupMandiCropAtPlace,
  type OtherLocationMandiRecord,
} from "@/lib/mandi-lookup";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type { ChatMessage } from "@/lib/types";

interface GeminiContentTurn {
  role: "user" | "model";
  parts: [{ text: string }];
}

function extractTurnText(item: unknown): string {
  if (!item || typeof item !== "object") return "";
  const rec = item as Record<string, unknown>;
  if (typeof rec.content === "string") return rec.content;
  if (typeof rec.text === "string") return rec.text;
  if (Array.isArray(rec.parts)) {
    return rec.parts
      .map((p) =>
        p &&
        typeof p === "object" &&
        typeof (p as { text?: unknown }).text === "string"
          ? (p as { text: string }).text
          : ""
      )
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

/**
 * Sanitizes multi-turn chat history into strict Gemini alternating user/model turns:
 * drops empty messages, strips leading model greetings, merges consecutive same-role turns,
 * caps to the most recent 12 turns, and ensures the final turn is from the user.
 */
function sanitizeMultiTurnContents(
  rawHistory: unknown,
  currentMessage: string
): GeminiContentTurn[] {
  const items = Array.isArray(rawHistory) ? rawHistory : [];
  const normalized: GeminiContentTurn[] = [];

  for (const item of items) {
    const text = extractTurnText(item).trim();
    if (!text) continue;
    const rawRole =
      item && typeof item === "object"
        ? String((item as { role?: unknown }).role || "").toLowerCase()
        : "";
    if (rawRole === "system") continue;
    const role: "user" | "model" = rawRole === "user" ? "user" : "model";

    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${text}`;
    } else {
      normalized.push({ role, parts: [{ text }] });
    }
  }

  while (normalized.length > 0 && normalized[0].role !== "user") {
    normalized.shift();
  }

  const cleanMsg = currentMessage.trim();
  const last = normalized[normalized.length - 1];
  if (last && last.role === "user") {
    if (last.parts[0].text !== cleanMsg && !last.parts[0].text.endsWith(cleanMsg)) {
      last.parts[0].text = `${last.parts[0].text}\n\n${cleanMsg}`;
    }
  } else {
    normalized.push({ role: "user", parts: [{ text: cleanMsg }] });
  }

  let capped = normalized.slice(-12);
  while (capped.length > 0 && capped[0].role !== "user") {
    capped = capped.slice(1);
  }

  return capped.length > 0
    ? capped
    : [{ role: "user", parts: [{ text: cleanMsg }] }];
}

export async function POST(request: NextRequest) {
  const { user, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const rl = checkRateLimit(`ai:chat:${user.id}`, RATE_LIMIT_AI);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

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
    userName?: string;
    location?: string;
    locationName?: string;
    activeCrop?: string;
    activeStage?: string;
    cropDay?: number;
    totalCropDays?: number;
    soilType?: string;
    farmAcreage?: number;
    weather?: {
      tempC?: number;
      rainProb?: number;
      humidity?: number;
      windKmh?: number;
    };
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
  if (message.length > MAX_PROMPT_CHARS) {
    return NextResponse.json(
      { error: `Message must be ${MAX_PROMPT_CHARS} characters or fewer.` },
      { status: 400 }
    );
  }

  const { targetLanguage } = resolveLanguage(body.language);
  const locationName =
    sanitizeSearchQuery(body.location || body.locationName, 80) || "India";
  const firstName = (body.userName || "")
    .trim()
    .split(/\s+/)[0]
    ?.replace(/[^a-zA-Z\u0900-\u097F\u0980-\u09FF'-]/g, "") || "";
  const languageRule = buildCriticalLanguageRule(targetLanguage, {
    fields: "headings, bullet points, table headers/cells, dosages, timings, and agronomic advice",
  });

  try {
    // Detect "Crop + Place" rate questions and inject verified live AGMARKNET numbers (with variety + cross-location comparison)
    let verifiedRateContext = "";
    const parsedCropPlace = parseCropPlaceQuery(message);
    if (parsedCropPlace && isRateIntentMessage(message)) {
      const liveLookup = await Promise.race([
        lookupMandiCropAtPlace({
          rawQuery: message,
          crop: parsedCropPlace.crop,
          place: parsedCropPlace.place,
          variety: parsedCropPlace.variety ?? null,
        }).catch(() => null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500)),
      ]);
      if (liveLookup) {
        if (liveLookup.primaryRecord) {
          const p = liveLookup.primaryRecord;
          const otherComparisonList = (
            liveLookup.otherLocations && liveLookup.otherLocations.length > 0
              ? liveLookup.otherLocations
              : liveLookup.nearbyMarkets
          )
            .slice(0, 5)
            .map((m) => {
              const ext = m as Partial<OtherLocationMandiRecord>;
              const diff =
                typeof ext.priceDiffPerQtl === "number" &&
                typeof ext.estNetGainPerQtl === "number"
                  ? `, ${ext.priceDiffPerQtl >= 0 ? "+" : ""}₹${ext.priceDiffPerQtl}/qtl vs local, est. net ${ext.estNetGainPerQtl >= 0 ? "+" : ""}₹${ext.estNetGainPerQtl}/qtl`
                  : "";
              return `${m.market} (${m.district}, ${m.state}) [${m.variety}]: ₹${m.modalPrice}/qtl (₹${m.pricePerKg}/kg${
                m.distanceKm !== null ? `, ~${m.distanceKm} km` : ""
              }${diff})`;
            })
            .join("; ");
          verifiedRateContext = `Verified Live AGMARKNET Rate Context (${liveLookup.matchLevel}): Commodity=${p.commodity}, Variety=${p.variety}${
            liveLookup.selectedVariety ? ` (Requested variety: ${liveLookup.selectedVariety})` : ""
          }, Market=${p.market}, District=${p.district}, State=${p.state}, Modal=₹${p.modalPrice}/qtl (₹${p.pricePerKg}/kg), Range=₹${p.minPrice}–₹${p.maxPrice}/qtl, Arrival=${p.arrivalDate}${
            p.distanceKm !== null ? `, Distance=${p.distanceKm} km` : ""
          }.${otherComparisonList ? ` Other Regional/State APMCs: ${otherComparisonList}.` : ""} Present these exact numbers transparently (including varieties and cross-location comparison) and do NOT invent any other rates.`;
        } else {
          verifiedRateContext = `Verified Live AGMARKNET Rate Context (no_live_data): ${
            liveLookup.notice ||
            `0 live rows found today for ${parsedCropPlace.crop} near ${parsedCropPlace.place}.`
          } State honestly that AGMARKNET has no live arrivals there today and NEVER invent or guess fake prices.`;
        }
      }
    }

    const historyList = Array.isArray(body.history) ? body.history : [];
    const isFirstTurn = historyList.filter((m) => m?.role === "assistant").length === 0;

    const liveCropLine = body.activeCrop
      ? `Active Crop: ${body.activeCrop}${
          body.activeStage ? ` — Stage: ${body.activeStage}` : ""
        }${
          typeof body.cropDay === "number" && typeof body.totalCropDays === "number"
            ? ` (Day ${body.cropDay} of ${body.totalCropDays})`
            : ""
        }`
      : "";
    const liveSoilLine = body.soilType ? `Soil Type: ${body.soilType}` : "";
    const liveAreaLine =
      typeof body.farmAcreage === "number" && body.farmAcreage > 0
        ? `Farm Size: ${body.farmAcreage} acres`
        : "";
    const liveWeatherLine = body.weather
      ? `Live Weather: ${body.weather.tempC ?? "--"}°C, ${body.weather.rainProb ?? "--"}% rain risk, ${body.weather.humidity ?? "--"}% humidity, Wind ${body.weather.windKmh ?? "--"} km/h`
      : "";

    const liveContextBlock = [
      `Region: ${locationName}`,
      firstName ? `Farmer Name: ${firstName}` : "",
      liveCropLine,
      liveSoilLine,
      liveAreaLine,
      liveWeatherLine,
      !liveCropLine && body.farmContext ? body.farmContext : "",
    ]
      .filter(Boolean)
      .join(" | ");

    const greetingRule = isFirstTurn
      ? `GREETING RULE: Never greet the city or say "Hello from ${locationName}" or "Hello ${locationName}". If greeting on this first turn, greet the farmer warmly by their first name (${firstName ? `"${firstName}"` : "simply 'Hello'"}) in ${targetLanguage}.`
      : `GREETING RULE: This is a follow-up turn. Skip all greetings and answer directly. Never say "Hello from ${locationName}".`;

    const strictDirective = `STRICT OUTPUT LANGUAGE: Respond 100% in ${targetLanguage}. Never reply in any other language, even if prior context or user typos look ambiguous.`;

    const systemPrompt = `${strictDirective}
${languageRule}

You are SmartAgri AI Agronomist, a practical, science-backed farming advisor.
${greetingRule}
CONTEXT FIDELITY RULE: Use ONLY the exact live crop and growth stage provided in the farm context below. If soil type or farm size is not provided, do NOT invent or assume one. Do NOT substitute another crop or variety unless the farmer explicitly asks about one.
Live Farm Context: ${liveContextBlock}
${verifiedRateContext ? `\n${verifiedRateContext}` : ""}
Format your answer cleanly using Markdown (concise headings, bullet points, bold key dosages/timings, and tables where helpful). Include organic and safe integrated pest/crop advice where relevant.
${strictDirective}`;

    const sanitizedContents = sanitizeMultiTurnContents(historyList, message);

    const { response } = await generateWithGeminiFallback(
      apiKey,
      {
        contents: sanitizedContents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.5,
          maxOutputTokens: 2048,
        },
      },
      { fallbackOnModelError: true }
    );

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

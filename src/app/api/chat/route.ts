import { NextRequest, NextResponse } from "next/server";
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
import { lookupMandiCropAtPlace } from "@/lib/mandi-lookup";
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
    // Detect "Crop + Place" rate questions and inject verified live AGMARKNET numbers
    let verifiedRateContext = "";
    const parsedCropPlace = parseCropPlaceQuery(message);
    if (parsedCropPlace && isRateIntentMessage(message)) {
      const liveLookup = await Promise.race([
        lookupMandiCropAtPlace({
          rawQuery: message,
          crop: parsedCropPlace.crop,
          place: parsedCropPlace.place,
        }).catch(() => null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
      ]);
      if (liveLookup) {
        if (liveLookup.primaryRecord) {
          const p = liveLookup.primaryRecord;
          const nearbyStr = liveLookup.nearbyMarkets
            .slice(0, 3)
            .map(
              (m) =>
                `${m.market} (${m.district}): ₹${m.modalPrice}/qtl (₹${m.pricePerKg}/kg${
                  m.distanceKm !== null ? `, ${m.distanceKm} km away` : ""
                })`
            )
            .join("; ");
          verifiedRateContext = `Verified Live AGMARKNET Rate Context (${liveLookup.matchLevel}): Commodity=${p.commodity}, Market=${p.market}, District=${p.district}, State=${p.state}, Modal=₹${p.modalPrice}/qtl (₹${p.pricePerKg}/kg), Range=₹${p.minPrice}–₹${p.maxPrice}/qtl, Arrival=${p.arrivalDate}${
            p.distanceKm !== null ? `, Distance=${p.distanceKm} km` : ""
          }.${nearbyStr ? ` Nearby APMCs: ${nearbyStr}.` : ""} Present these exact numbers transparently and do NOT invent any other rates.`;
        } else {
          verifiedRateContext = `Verified Live AGMARKNET Rate Context (no_live_data): ${
            liveLookup.notice ||
            `0 live rows found today for ${parsedCropPlace.crop} near ${parsedCropPlace.place}.`
          } State honestly that AGMARKNET has no live arrivals there today and NEVER invent or guess fake prices.`;
        }
      }
    }

    const historyTranscript = (body.history ?? [])
      .slice(-10)
      .map((m) => `${m.role === "user" ? "Farmer" : "Agronomist"}: ${m.content}`)
      .join("\n");

    const strictDirective = `CRITICAL: Output language MUST be strictly ${targetLanguage}. Never reply in any other language, even if prior context or user typos look ambiguous.`;

    const systemPrompt = `${strictDirective}
${languageRule}

You are AgriSmart AI, a practical, empathetic, science-backed agronomist helping farmers in ${locationName}.
${body.farmContext ? `Live Farm Context: ${body.farmContext}` : ""}
${verifiedRateContext ? `\n${verifiedRateContext}` : ""}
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

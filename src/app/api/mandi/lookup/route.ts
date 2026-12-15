import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMIT_TRANSLATE_MANDI,
  rateLimitResponse,
  sanitizeFiniteNumber,
  sanitizeSearchQuery,
} from "@/lib/apiSecurity";
import { parseCropPlaceQuery } from "@/lib/cropPlaceParser";
import { lookupMandiCropAtPlace } from "@/lib/mandi-lookup";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { user, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const rl = checkRateLimit(
    `mandi:lookup:${user.id}`,
    RATE_LIMIT_TRANSLATE_MANDI
  );
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const { searchParams } = new URL(request.url);
  const rawQ = sanitizeSearchQuery(searchParams.get("q"), 80);
  let crop = sanitizeSearchQuery(searchParams.get("crop"), 60);
  let place = sanitizeSearchQuery(searchParams.get("place"), 60);
  let variety = sanitizeSearchQuery(searchParams.get("variety"), 60);
  const transportRatePerKm =
    sanitizeFiniteNumber(searchParams.get("transportRate"), 0, 10_000) ??
    undefined;

  if (rawQ && (!crop || !place)) {
    const parsed = parseCropPlaceQuery(rawQ);
    if (parsed) {
      crop = crop || sanitizeSearchQuery(parsed.crop, 60);
      place = place || sanitizeSearchQuery(parsed.place, 60);
      variety = variety || sanitizeSearchQuery(parsed.variety, 60);
    }
  }

  if (!crop || !place) {
    return NextResponse.json(
      {
        error:
          'Provide either ?q="Jyoti potato from panjipara" or both ?crop=Potato&place=Panjipara.',
      },
      { status: 400 }
    );
  }

  const result = await lookupMandiCropAtPlace({
    rawQuery: rawQ || `${variety ? `${variety} ` : ""}${crop} from ${place}`,
    crop,
    place,
    variety: variety || null,
    transportRatePerKm,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "private, max-age=120",
    },
  });
}

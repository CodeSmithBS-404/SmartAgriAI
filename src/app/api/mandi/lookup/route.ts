import { NextRequest, NextResponse } from "next/server";
import { parseCropPlaceQuery } from "@/lib/cropPlaceParser";
import { lookupMandiCropAtPlace } from "@/lib/mandi-lookup";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawQ = searchParams.get("q")?.trim() || "";
  let crop = searchParams.get("crop")?.trim() || "";
  let place = searchParams.get("place")?.trim() || "";

  if (rawQ && (!crop || !place)) {
    const parsed = parseCropPlaceQuery(rawQ);
    if (parsed) {
      crop = crop || parsed.crop;
      place = place || parsed.place;
    }
  }

  if (!crop || !place) {
    return NextResponse.json(
      {
        error:
          'Provide either ?q="potato from panjipara" or both ?crop=Potato&place=Panjipara.',
      },
      { status: 400 }
    );
  }

  const result = await lookupMandiCropAtPlace({
    rawQuery: rawQ || `${crop} from ${place}`,
    crop,
    place,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}

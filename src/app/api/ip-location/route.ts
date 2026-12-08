import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const rawCity = request.headers.get("x-vercel-ip-city");
  const rawRegion = request.headers.get("x-vercel-ip-country-region");
  const rawCountry = request.headers.get("x-vercel-ip-country");
  const rawLat = request.headers.get("x-vercel-ip-latitude");
  const rawLon = request.headers.get("x-vercel-ip-longitude");

  const city = rawCity ? decodeURIComponent(rawCity).trim() : "";
  const state = rawRegion ? decodeURIComponent(rawRegion).trim() : "";
  const country = rawCountry ? decodeURIComponent(rawCountry).trim() : "";
  const lat = rawLat ? Number(rawLat) : NaN;
  const lon = rawLon ? Number(rawLon) : NaN;

  if (city && Number.isFinite(lat) && Number.isFinite(lon)) {
    return NextResponse.json({
      city,
      state,
      country: country || "IN",
      lat,
      lon,
      label: [city, state, country || "IN"].filter(Boolean).join(", "),
      source: "vercel-ip",
    });
  }

  // Localhost / non-Vercel development fallback
  return NextResponse.json({
    city: "Siliguri",
    state: "West Bengal",
    country: "IN",
    lat: 26.7271,
    lon: 88.3953,
    label: "Siliguri, West Bengal, IN",
    source: "localhost-default",
  });
}

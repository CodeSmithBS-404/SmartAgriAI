import { NextRequest, NextResponse } from "next/server";
import type { GeoLocationOption } from "@/lib/types";

interface OWMGeoItem {
  name?: string;
  state?: string;
  country?: string;
  lat?: number;
  lon?: number;
}

function formatLocationLabel(name: string, state: string, country: string): string {
  return [name, state, country].filter(Boolean).join(", ");
}

function normalizeItems(items: OWMGeoItem[]): GeoLocationOption[] {
  const seen = new Set<string>();
  const normalized: GeoLocationOption[] = [];

  for (const item of items) {
    if (
      !item.name ||
      typeof item.lat !== "number" ||
      typeof item.lon !== "number"
    ) {
      continue;
    }
    const name = item.name.trim();
    const state = (item.state || "").trim();
    const country = (item.country || "").trim();
    const dedupeKey = `${name.toLowerCase()}|${state.toLowerCase()}|${country.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    normalized.push({
      name,
      state,
      country,
      lat: item.lat,
      lon: item.lon,
      label: formatLocationLabel(name, state, country),
    });
  }

  return normalized;
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENWEATHER_API_KEY is missing on the server." },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const lat = searchParams.get("lat")?.trim();
  const lon = searchParams.get("lon")?.trim();

  // Reverse geocoding from GPS coordinates
  if (lat && lon) {
    try {
      const reverseUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&limit=1&appid=${encodeURIComponent(apiKey)}`;
      const res = await fetch(reverseUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: `Reverse geocoding failed (${res.status}).` },
          { status: res.status }
        );
      }
      const raw = (await res.json()) as OWMGeoItem[];
      const results = normalizeItems(Array.isArray(raw) ? raw : []);
      return NextResponse.json({ results });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Failed to resolve coordinates.",
        },
        { status: 502 }
      );
    }
  }

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const hasCountryCode = q.includes(",");
    const urls = [
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=5&appid=${encodeURIComponent(apiKey)}`,
    ];
    // Ensure Indian cities (e.g. "Patna") are always fetched and prioritized when no country is specified
    if (!hasCountryCode) {
      urls.push(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(`${q},IN`)}&limit=5&appid=${encodeURIComponent(apiKey)}`
      );
    }

    const responses = await Promise.all(
      urls.map((u) =>
        fetch(u, {
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
        }).catch(() => null)
      )
    );

    const combinedRaw: OWMGeoItem[] = [];
    for (const r of responses) {
      if (r && r.ok) {
        const json = (await r.json().catch(() => [])) as OWMGeoItem[];
        if (Array.isArray(json)) {
          combinedRaw.push(...json);
        }
      }
    }

    const normalized = normalizeItems(combinedRaw);

    // Prioritize country === "IN" when user did not explicitly enter a country code
    if (!hasCountryCode) {
      normalized.sort((a, b) => {
        const aIn = a.country === "IN" ? 0 : 1;
        const bIn = b.country === "IN" ? 0 : 1;
        if (aIn !== bIn) return aIn - bIn;
        const aExact = a.name.toLowerCase() === q.toLowerCase() ? 0 : 1;
        const bExact = b.name.toLowerCase() === q.toLowerCase() ? 0 : 1;
        return aExact - bExact;
      });
    }

    return NextResponse.json({ results: normalized.slice(0, 5) });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Geocoding error: ${err.message}`
            : "Failed to search cities.",
      },
      { status: 502 }
    );
  }
}

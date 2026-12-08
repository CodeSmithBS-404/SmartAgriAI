import { NextRequest, NextResponse } from "next/server";
import { normalizeIndianStateName } from "@/lib/india-states";
import type { GeoLocationOption } from "@/lib/types";

interface OWMGeoItem {
  name?: string;
  state?: string;
  country?: string;
  lat?: number;
  lon?: number;
}

interface OWMZipResponse {
  zip?: string;
  name?: string;
  lat?: number;
  lon?: number;
  country?: string;
}

interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  hamlet?: string;
  suburb?: string;
  municipality?: string;
  neighbourhood?: string;
  county?: string;
  state_district?: string;
  district?: string;
  state?: string;
  postcode?: string;
  country_code?: string;
}

interface NominatimItem {
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  address?: NominatimAddress;
}

const NOMINATIM_HEADERS: Record<string, string> = {
  "User-Agent":
    "AgriSmartAI/1.0 (https://github.com/CodeSmithBS-404/SmartAgri; smartagri-geocode)",
  Accept: "application/json",
  "Accept-Language": "en",
};

function cleanDistrictName(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/\s+(district|subdistrict|tehsil|taluka|mandal)$/i, "")
    .trim();
}

function formatLocationLabel(
  name: string,
  state: string,
  country: string,
  pin?: string
): string {
  const base = [name, state, country].filter(Boolean).join(", ");
  return pin ? `${base} (${pin})` : base;
}

function dedupeOptions(items: GeoLocationOption[]): GeoLocationOption[] {
  const seen = new Set<string>();
  const deduped: GeoLocationOption[] = [];

  for (const item of items) {
    const key = `${item.name.toLowerCase()}|${item.state.toLowerCase()}|${item.country.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }

  return deduped;
}

function normalizeOwmItems(items: OWMGeoItem[]): GeoLocationOption[] {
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
    const country = (item.country || "").trim().toUpperCase();
    const rawState = (item.state || "").trim();
    const state =
      country === "IN" ? normalizeIndianStateName(rawState) : rawState;

    normalized.push({
      name,
      state,
      country,
      lat: item.lat,
      lon: item.lon,
      label: formatLocationLabel(name, state, country),
    });
  }

  return dedupeOptions(normalized);
}

function normalizeNominatimItems(
  items: NominatimItem[],
  pin?: string
): GeoLocationOption[] {
  const normalized: GeoLocationOption[] = [];

  for (const item of items) {
    const lat = Number(item.lat);
    const lon = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const addr = item.address ?? {};
    const district = cleanDistrictName(
      addr.state_district || addr.district || addr.county
    );
    const rawCity =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.hamlet ||
      addr.municipality ||
      addr.suburb ||
      addr.neighbourhood ||
      district ||
      item.name ||
      item.display_name?.split(",")[0] ||
      "";
    const name = rawCity.trim();
    if (!name) continue;

    const country = (addr.country_code || "in").toUpperCase();
    const rawState = (addr.state || "").trim();
    const state = country === "IN" ? normalizeIndianStateName(rawState) : rawState;

    normalized.push({
      name,
      district: district || undefined,
      state,
      country,
      lat,
      lon,
      label: formatLocationLabel(name, state, country, pin),
    });
  }

  return dedupeOptions(normalized);
}

async function fetchOwmReverse(
  lat: number | string,
  lon: number | string,
  apiKey: string
): Promise<GeoLocationOption | null> {
  const reverseUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${encodeURIComponent(
    String(lat)
  )}&lon=${encodeURIComponent(String(lon))}&limit=1&appid=${encodeURIComponent(apiKey)}`;

  const res = await fetch(reverseUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);

  if (!res || !res.ok) return null;
  const raw = (await res.json().catch(() => [])) as OWMGeoItem[];
  const items = normalizeOwmItems(Array.isArray(raw) ? raw : []);
  return items[0] ?? null;
}

async function fetchNominatimSearch(
  query: string,
  pin?: string,
  indiaOnly = true
): Promise<GeoLocationOption[]> {
  const countryParam = indiaOnly ? "&countrycodes=in" : "";
  const url = pin
    ? `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(
        pin
      )}&countrycodes=in&format=json&addressdetails=1&limit=5`
    : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )}${countryParam}&format=json&addressdetails=1&limit=5`;

  const res = await fetch(url, {
    headers: NOMINATIM_HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  }).catch(() => null);

  if (!res || !res.ok) return [];
  const raw = (await res.json().catch(() => [])) as NominatimItem[];
  return normalizeNominatimItems(Array.isArray(raw) ? raw : [], pin);
}

async function fetchNominatimReverse(
  lat: string,
  lon: string
): Promise<GeoLocationOption | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lon)}&format=json&addressdetails=1`;

  const res = await fetch(url, {
    headers: NOMINATIM_HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  }).catch(() => null);

  if (!res || !res.ok) return null;
  const raw = (await res.json().catch(() => null)) as NominatimItem | null;
  if (!raw) return null;
  return normalizeNominatimItems([raw])[0] ?? null;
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

  // 1) Reverse geocoding from GPS coordinates
  if (lat && lon) {
    try {
      const [owmResult, nomResult] = await Promise.all([
        fetchOwmReverse(lat, lon, apiKey),
        fetchNominatimReverse(lat, lon),
      ]);

      if (owmResult || nomResult) {
        const merged: GeoLocationOption = {
          name: owmResult?.name || nomResult?.name || "Current Location",
          district: nomResult?.district || owmResult?.district,
          state:
            owmResult?.state ||
            nomResult?.state ||
            "",
          country: owmResult?.country || nomResult?.country || "IN",
          lat: owmResult?.lat ?? nomResult?.lat ?? Number(lat),
          lon: owmResult?.lon ?? nomResult?.lon ?? Number(lon),
          label: formatLocationLabel(
            owmResult?.name || nomResult?.name || "Current Location",
            owmResult?.state || nomResult?.state || "",
            owmResult?.country || nomResult?.country || "IN"
          ),
        };
        return NextResponse.json({ results: [merged] });
      }

      return NextResponse.json({ results: [] });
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

  // 2) 6-digit Indian PIN code lookup (OpenWeather Zip API + state/district enrichment / Nominatim fallback)
  if (/^\d{6}$/.test(q)) {
    try {
      const zipUrl = `https://api.openweathermap.org/geo/1.0/zip?zip=${encodeURIComponent(
        q
      )},IN&appid=${encodeURIComponent(apiKey)}`;

      const [zipRes, nomPinResults] = await Promise.all([
        fetch(zipUrl, {
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
        }).catch(() => null),
        fetchNominatimSearch(q, q),
      ]);

      const results: GeoLocationOption[] = [];

      if (zipRes && zipRes.ok) {
        const zipData = (await zipRes.json().catch(() => null)) as
          | OWMZipResponse
          | null;
        if (
          zipData &&
          typeof zipData.lat === "number" &&
          typeof zipData.lon === "number"
        ) {
          const reverseMatch =
            nomPinResults[0] ?? (await fetchOwmReverse(zipData.lat, zipData.lon, apiKey));
          const cityName = (zipData.name || reverseMatch?.name || `PIN ${q}`).trim();
          const stateName = reverseMatch?.state || "";
          const country = (zipData.country || "IN").trim();
          results.push({
            name: cityName,
            district: nomPinResults[0]?.district || reverseMatch?.district,
            state: stateName,
            country,
            lat: zipData.lat,
            lon: zipData.lon,
            label: formatLocationLabel(cityName, stateName, country, q),
          });
        }
      }

      for (const nom of nomPinResults) {
        results.push(nom);
      }

      return NextResponse.json({ results: dedupeOptions(results).slice(0, 5) });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? `PIN lookup error: ${err.message}`
              : "Failed to resolve PIN code.",
        },
        { status: 502 }
      );
    }
  }

  // 3) Text city / town / village search (OpenWeather Direct + OpenStreetMap Nominatim fallback when < 2 results)
  try {
    const hasCountryCode = q.includes(",");
    const urls = [
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
        q
      )}&limit=5&appid=${encodeURIComponent(apiKey)}`,
    ];
    if (!hasCountryCode) {
      urls.push(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
          `${q},IN`
        )}&limit=5&appid=${encodeURIComponent(apiKey)}`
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

    let normalized = normalizeOwmItems(combinedRaw);

    // Fall back to OpenStreetMap Nominatim when OWM returns < 2 results
    if (normalized.length < 2) {
      const nominatimResults = await fetchNominatimSearch(
        q,
        undefined,
        !hasCountryCode
      );
      normalized = dedupeOptions([...normalized, ...nominatimResults]);
    }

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

    return NextResponse.json({ results: normalized.slice(0, 6) });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Geocoding error: ${err.message}`
            : "Failed to search locations.",
      },
      { status: 502 }
    );
  }
}

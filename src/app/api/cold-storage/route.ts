import { NextRequest, NextResponse } from "next/server";
import type { ColdStorageFacility } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

interface OlaPlaceItem {
  place_id?: string;
  name?: string;
  description?: string;
  formatted_address?: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
  geometry?: {
    location?: {
      lat?: number;
      lng?: number;
    };
  };
  opening_hours?: {
    open_now?: boolean;
  };
  business_status?: string;
  types?: string[];
}

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface NominatimResult {
  place_id?: number;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  type?: string;
  class?: string;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const USER_AGENT = "SmartAgriAI/1.0 (https://smartagri.local)";

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function classifyFacility(
  tags: Record<string, string>,
  name: string,
  types?: string[]
): ColdStorageFacility["category"] {
  const hay = `${name} ${tags.amenity || ""} ${tags.building || ""} ${tags.industrial || ""} ${(types || []).join(" ")}`.toLowerCase();
  if (
    hay.includes("cold") ||
    hay.includes("himghar") ||
    hay.includes("sheet") ||
    hay.includes("ice") ||
    hay.includes("chiller") ||
    hay.includes("refriger")
  ) {
    return "Cold Storage";
  }
  if (
    hay.includes("warehouse") ||
    hay.includes("godown") ||
    hay.includes("fci") ||
    hay.includes("cwc")
  ) {
    return "Warehouse";
  }
  return "Agro Hub";
}

function buildAddress(tags: Record<string, string>): string {
  const parts = [
    tags["addr:street"],
    tags["addr:suburb"] || tags["addr:village"] || tags["addr:town"],
    tags["addr:city"] || tags["addr:district"],
    tags["addr:state"],
    tags["addr:postcode"],
  ].filter(Boolean);
  return parts.join(", ");
}

function buildMapsLinks(name: string, address: string, lat: number, lon: number) {
  const query = [name, address].filter(Boolean).join(" ");
  return {
    googleMapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`,
    googleMapsSearchUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      query || `${lat},${lon}`
    )}`,
  };
}

function deduplicateByProximity(
  items: ColdStorageFacility[],
  seenIds: Set<string>
): ColdStorageFacility[] {
  const deduped: ColdStorageFacility[] = [];
  for (const item of items) {
    if (seenIds.has(item.id)) continue;
    const nearDuplicate = deduped.some((existing) => {
      const dist = haversineKm(existing.lat, existing.lon, item.lat, item.lon);
      if (dist < 0.3) return true;
      return (
        existing.name.toLowerCase() === item.name.toLowerCase() && dist < 1.5
      );
    });
    if (nearDuplicate) continue;
    seenIds.add(item.id);
    deduped.push(item);
  }
  return deduped;
}

async function queryOlaTextSearch(
  apiKey: string,
  input: string,
  lat: number,
  lon: number,
  radiusMeters: number
): Promise<OlaPlaceItem[]> {
  const url = new URL("https://api.olamaps.io/places/v1/textsearch");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("input", input);
  url.searchParams.set("location", `${lat},${lon}`);
  url.searchParams.set("radius", String(radiusMeters));

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) return [];
  const json = (await res.json().catch(() => null)) as {
    predictions?: OlaPlaceItem[];
    results?: OlaPlaceItem[];
  } | null;

  if (!json) return [];
  if (Array.isArray(json.predictions) && json.predictions.length > 0) {
    return json.predictions;
  }
  if (Array.isArray(json.results) && json.results.length > 0) {
    return json.results;
  }
  return [];
}

async function queryTier1OlaMaps(
  apiKey: string,
  lat: number,
  lon: number,
  radiusKm: number
): Promise<ColdStorageFacility[]> {
  const radiusMeters = Math.round(radiusKm * 1000);
  const primary = await queryOlaTextSearch(
    apiKey,
    "cold storage",
    lat,
    lon,
    radiusMeters
  ).catch(() => []);

  let combined = [...primary];
  if (combined.length < 5) {
    const extra = await Promise.all([
      queryOlaTextSearch(apiKey, "himghar", lat, lon, radiusMeters).catch(
        () => []
      ),
      queryOlaTextSearch(apiKey, "cold store", lat, lon, radiusMeters).catch(
        () => []
      ),
    ]);
    combined = [...combined, ...extra.flat()];
  }

  const mapped: ColdStorageFacility[] = [];
  for (let idx = 0; idx < combined.length; idx++) {
    const p = combined[idx];
    const pLat = p.geometry?.location?.lat;
    const pLon = p.geometry?.location?.lng;
    if (typeof pLat !== "number" || typeof pLon !== "number") continue;

    const distanceKm = Number(haversineKm(lat, lon, pLat, pLon).toFixed(1));
    if (distanceKm > radiusKm + 2) continue;

    const name = (
      p.name ||
      p.structured_formatting?.main_text ||
      "Cold Storage Facility"
    ).trim();
    const address = (
      p.formatted_address ||
      p.description ||
      p.structured_formatting?.secondary_text ||
      ""
    ).trim();

    mapped.push({
      id: p.place_id || `ola-${idx}-${pLat.toFixed(4)}`,
      name,
      category: classifyFacility({}, name, p.types),
      distanceKm,
      address,
      lat: pLat,
      lon: pLon,
      openNow:
        typeof p.opening_hours?.open_now === "boolean"
          ? p.opening_hours.open_now
          : null,
      businessStatus: p.business_status ?? null,
      source: "ola",
      ...buildMapsLinks(name, address, pLat, pLon),
    });
  }

  mapped.sort((a, b) => a.distanceKm - b.distanceKm);
  return deduplicateByProximity(mapped, new Set<string>());
}

async function queryOverpass(
  lat: number,
  lon: number,
  radiusKm: number
): Promise<ColdStorageFacility[]> {
  const radiusMeters = Math.round(radiusKm * 1000);
  const overpassQuery = `
[out:json][timeout:8];
(
  nwr["industrial"="cold_storage"](around:${radiusMeters},${lat},${lon});
  nwr["amenity"="cold_storage"](around:${radiusMeters},${lat},${lon});
  nwr["building"="cold_storage"](around:${radiusMeters},${lat},${lon});
  nwr["building"="warehouse"](around:${radiusMeters},${lat},${lon});
  nwr["amenity"="warehouse"](around:${radiusMeters},${lat},${lon});
  nwr["name"~"cold|himghar|ice|chiller|warehouse|storage",i](around:${radiusMeters},${lat},${lon});
);
out center 60;
`.trim();

  let elements: OverpassElement[] = [];
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "User-Agent": USER_AGENT,
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) continue;
      const json = (await res.json().catch(() => null)) as {
        elements?: OverpassElement[];
      } | null;
      if (json && Array.isArray(json.elements)) {
        elements = json.elements;
        break;
      }
    } catch {
      // Try secondary mirror
    }
  }

  const facilities: ColdStorageFacility[] = [];
  for (const el of elements) {
    const elLat = el.lat ?? el.center?.lat;
    const elLon = el.lon ?? el.center?.lon;
    if (typeof elLat !== "number" || typeof elLon !== "number") continue;

    const tags = el.tags ?? {};
    const name = (
      tags.name ||
      tags["name:en"] ||
      tags.operator ||
      (tags.building === "cold_storage" ||
      tags.amenity === "cold_storage" ||
      tags.industrial === "cold_storage"
        ? "Cold Storage Facility"
        : "Agricultural Warehouse")
    ).trim();

    const distanceKm = Number(haversineKm(lat, lon, elLat, elLon).toFixed(1));
    if (distanceKm > radiusKm + 2) continue;

    const address = buildAddress(tags);
    const openingHours = (tags.opening_hours || "").trim();
    const is24Hours = openingHours === "24/7";
    const isTempClosed =
      Boolean(tags["disused:amenity"]) ||
      Boolean(tags["disused:building"]) ||
      tags.status === "temporarily_closed";

    facilities.push({
      id: `osm-${el.type}-${el.id}`,
      name,
      category: classifyFacility(tags, name),
      distanceKm,
      address,
      lat: elLat,
      lon: elLon,
      is24Hours,
      openNow: is24Hours ? true : null,
      businessStatus: isTempClosed ? "CLOSED_TEMPORARILY" : null,
      source: "overpass",
      ...buildMapsLinks(name, address, elLat, elLon),
    });
  }

  return facilities;
}

async function queryNominatim(
  lat: number,
  lon: number,
  radiusKm: number,
  city: string,
  state: string
): Promise<ColdStorageFacility[]> {
  const dLat = radiusKm / 111.32;
  const dLon =
    radiusKm / Math.max(0.2, 111.32 * Math.cos((lat * Math.PI) / 180));
  const viewbox = [lon - dLon, lat + dLat, lon + dLon, lat - dLat]
    .map((n) => n.toFixed(4))
    .join(",");

  const regionText = [city, state].filter(Boolean).join(" ");
  const queries = [
    regionText
      ? `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          `cold storage near ${regionText}`
        )}&format=jsonv2&limit=15&countrycodes=in`
      : null,
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      "cold storage"
    )}&format=jsonv2&limit=15&bounded=1&viewbox=${encodeURIComponent(viewbox)}`,
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      "warehouse"
    )}&format=jsonv2&limit=15&bounded=1&viewbox=${encodeURIComponent(viewbox)}`,
  ].filter((u): u is string => Boolean(u));

  const batches = await Promise.all(
    queries.map(async (url) => {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      }).catch(() => null);
      if (!res?.ok) return [];
      const arr = (await res.json().catch(() => [])) as NominatimResult[];
      return Array.isArray(arr) ? arr : [];
    })
  );

  const facilities: ColdStorageFacility[] = [];
  for (const item of batches.flat()) {
    const elLat = Number(item.lat);
    const elLon = Number(item.lon);
    if (!Number.isFinite(elLat) || !Number.isFinite(elLon)) continue;

    const distanceKm = Number(haversineKm(lat, lon, elLat, elLon).toFixed(1));
    if (distanceKm > radiusKm + 2) continue;

    const name = (
      item.name ||
      item.display_name?.split(",")[0] ||
      "Cold Storage / Warehouse"
    ).trim();
    const address = (item.display_name || "").trim();

    facilities.push({
      id: `nom-${item.place_id ?? `${elLat.toFixed(4)}-${elLon.toFixed(4)}`}`,
      name,
      category: classifyFacility({}, name, [item.type || "", item.class || ""]),
      distanceKm,
      address,
      lat: elLat,
      lon: elLon,
      openNow: null,
      businessStatus: null,
      source: "nominatim",
      ...buildMapsLinks(name, address, elLat, elLon),
    });
  }

  return facilities;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  const searchRadiusKm = Math.min(
    120,
    Math.max(25, Number(searchParams.get("radiusKm")) || 75)
  );
  const city = searchParams.get("city")?.trim() || "";
  const state = searchParams.get("state")?.trim() || "";

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json(
      { error: "Valid lat and lon parameters are required." },
      { status: 400 }
    );
  }

  const locationQuery =
    [city, state].filter(Boolean).join(" ") || `${lat},${lon}`;
  const fallbackMapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `cold storage near ${locationQuery}`
  )}`;

  const olaApiKey = process.env.OLA_MAPS_API_KEY?.trim();

  // Tier 1: Ola Maps Places API
  if (olaApiKey) {
    const olaFacilities = await queryTier1OlaMaps(
      olaApiKey,
      lat,
      lon,
      searchRadiusKm
    );
    if (olaFacilities.length > 0) {
      return NextResponse.json(
        {
          facilities: olaFacilities.slice(0, 20),
          searchRadiusKm,
          fallbackMapsUrl,
          source: "ola",
        },
        { headers: NO_STORE_HEADERS }
      );
    }
  }

  // Tier 2: Upgraded Free Fallback (Overpass + Nominatim in parallel)
  const [overpassRes, nominatimRes] = await Promise.allSettled([
    queryOverpass(lat, lon, searchRadiusKm),
    queryNominatim(lat, lon, searchRadiusKm, city, state),
  ]);

  const merged = [
    ...(overpassRes.status === "fulfilled" ? overpassRes.value : []),
    ...(nominatimRes.status === "fulfilled" ? nominatimRes.value : []),
  ].sort((a, b) => a.distanceKm - b.distanceKm);

  const facilities = deduplicateByProximity(merged, new Set<string>()).slice(
    0,
    20
  );

  return NextResponse.json(
    {
      facilities,
      searchRadiusKm,
      fallbackMapsUrl,
      source: facilities.length > 0 ? "osm" : "unavailable",
    },
    { headers: NO_STORE_HEADERS }
  );
}

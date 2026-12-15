import { resolveCropAliases } from "@/lib/cropPlaceParser";
import {
  getAgmarknetStateQueryCandidates,
  normalizeIndianStateName,
} from "@/lib/india-states";
import type { MandiPriceRecord } from "@/lib/types";

export interface MandiLookupRecord extends MandiPriceRecord {
  pricePerKg: number;
  distanceKm: number | null;
}

export interface ResolvedLookupPlace {
  name: string;
  district: string;
  state: string;
  lat: number | null;
  lon: number | null;
  label: string;
}

export interface MandiLookupResponse {
  query: string;
  parsed: { crop: string; place: string };
  matchLevel:
    | "exact_market"
    | "district_apmc"
    | "state_regional"
    | "no_live_data";
  resolvedPlace: ResolvedLookupPlace | null;
  primaryRecord: MandiLookupRecord | null;
  nearbyMarkets: MandiLookupRecord[];
  source: "AGMARKNET (data.gov.in)";
  notice?: string;
  updatedAt: string;
}

interface DataGovRecord {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

interface NominatimLookupItem {
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    hamlet?: string;
    suburb?: string;
    county?: string;
    state_district?: string;
    district?: string;
    state?: string;
    country_code?: string;
  };
}

const AGMARKNET_RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";
const GEOCODE_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MANDI_CACHE_TTL_MS = 8 * 60 * 1000; // 8 minutes

const geocodeCache = new Map<
  string,
  { place: ResolvedLookupPlace | null; expiresAt: number }
>();

const agmarknetCache = new Map<
  string,
  { records: MandiPriceRecord[]; expiresAt: number }
>();

const NOMINATIM_HEADERS: Record<string, string> = {
  "User-Agent":
    "AgriSmartAI/1.0 (https://github.com/CodeSmithBS-404/SmartAgri; mandi-lookup)",
  Accept: "application/json",
  "Accept-Language": "en",
};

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
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function cleanDistrict(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/\s+(district|subdivision|subdistrict|tehsil|taluka|mandal)$/i, "")
    .trim();
}

function parseArrivalDate(dateStr: string): number {
  const parts = dateStr.split(/[/-]/);
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    if (d && m && y) return new Date(y, m - 1, d).getTime();
  }
  return Date.parse(dateStr) || 0;
}

export async function geocodePlaceInIndia(
  rawPlace: string
): Promise<ResolvedLookupPlace | null> {
  const trimmed = rawPlace.trim();
  if (!trimmed) return null;
  const cacheKey = trimmed.toLowerCase();
  const cached = geocodeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.place;
  }

  let resolved: ResolvedLookupPlace | null = null;

  // Optional Ola Maps geocode if key exists
  const olaKey = process.env.OLA_MAPS_API_KEY?.trim();
  if (olaKey) {
    try {
      const olaUrl = `https://api.olamaps.io/places/v1/geocode?address=${encodeURIComponent(
        `${trimmed}, India`
      )}&api_key=${encodeURIComponent(olaKey)}`;
      const res = await fetch(olaUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          geocodingResults?: Array<{
            formatted_address?: string;
            geometry?: { location?: { lat?: number; lng?: number } };
            address_components?: Array<{
              long_name?: string;
              types?: string[];
            }>;
          }>;
        };
        const top = data.geocodingResults?.[0];
        const lat = top?.geometry?.location?.lat;
        const lon = top?.geometry?.location?.lng;
        if (typeof lat === "number" && typeof lon === "number") {
          const comps = top?.address_components ?? [];
          const findComp = (t: string) =>
            comps.find((c) => c.types?.includes(t))?.long_name || "";
          const state = normalizeIndianStateName(
            findComp("administrative_area_level_1")
          );
          const district = cleanDistrict(
            findComp("administrative_area_level_2") ||
              findComp("administrative_area_level_3")
          );
          const name =
            findComp("locality") ||
            findComp("sublocality") ||
            trimmed;
          resolved = {
            name,
            district,
            state,
            lat,
            lon,
            label: [name, district, state].filter(Boolean).join(", "),
          };
        }
      }
    } catch {
      // Fall through to Nominatim
    }
  }

  // Primary free Nominatim geocode in India (handles rural towns like Panjipara cleanly)
  if (!resolved) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=4&countrycodes=in&q=${encodeURIComponent(
        trimmed
      )}`;
      const res = await fetch(nomUrl, {
        headers: NOMINATIM_HEADERS,
        cache: "no-store",
        signal: AbortSignal.timeout(5500),
      });
      if (res.ok) {
        const items = (await res.json()) as NominatimLookupItem[];
        const top = items[0];
        if (top) {
          const lat = Number(top.lat);
          const lon = Number(top.lon);
          const addr = top.address ?? {};
          const name = (
            top.name ||
            addr.village ||
            addr.town ||
            addr.city ||
            addr.suburb ||
            addr.hamlet ||
            trimmed
          ).trim();
          const district = cleanDistrict(
            addr.state_district || addr.district || addr.county
          );
          const state = normalizeIndianStateName(addr.state || "");
          resolved = {
            name,
            district,
            state,
            lat: Number.isFinite(lat) ? lat : null,
            lon: Number.isFinite(lon) ? lon : null,
            label: [name, district, state].filter(Boolean).join(", "),
          };
        }
      }
    } catch {
      // Ignore Nominatim failure
    }
  }

  geocodeCache.set(cacheKey, {
    place: resolved,
    expiresAt: Date.now() + GEOCODE_CACHE_TTL_MS,
  });
  return resolved;
}

async function queryAgmarknetLive(
  apiKey: string,
  filters: {
    state?: string;
    district?: string;
    commodity?: string;
    market?: string;
  },
  limit = 60
): Promise<{ ok: boolean; records: MandiPriceRecord[] }> {
  const key = `${(filters.state || "").toLowerCase()}|${(
    filters.district || ""
  ).toLowerCase()}|${(filters.commodity || "").toLowerCase()}|${(
    filters.market || ""
  ).toLowerCase()}|${limit}`;

  const cached = agmarknetCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return { ok: true, records: cached.records };
  }

  const url = new URL(
    `https://api.data.gov.in/resource/${AGMARKNET_RESOURCE_ID}`
  );
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", String(limit));
  if (filters.state?.trim()) {
    url.searchParams.set("filters[state]", filters.state.trim());
  }
  if (filters.district?.trim()) {
    url.searchParams.set("filters[district]", filters.district.trim());
  }
  if (filters.commodity?.trim()) {
    url.searchParams.set("filters[commodity]", filters.commodity.trim());
  }
  if (filters.market?.trim()) {
    url.searchParams.set("filters[market]", filters.market.trim());
  }

  try {
    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SmartAgriAI/1.0)",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return { ok: false, records: [] };
    const data = (await res.json()) as {
      records?: DataGovRecord[];
      error?: string;
    };
    if (data.error) return { ok: false, records: [] };

    const records: MandiPriceRecord[] = (
      Array.isArray(data.records) ? data.records : []
    )
      .map((r, idx) => {
        const minPrice = Number(r.min_price) || 0;
        const maxPrice = Number(r.max_price) || 0;
        const modalPrice = Number(r.modal_price) || 0;
        const market = (r.market || "Unknown Market").trim();
        const commodity = (r.commodity || "Unknown Commodity").trim();
        const arrivalDate = (r.arrival_date || "").trim();
        return {
          id: `${commodity}-${market}-${arrivalDate}-${idx}`,
          state: normalizeIndianStateName(r.state || ""),
          district: (r.district || "").trim(),
          market,
          commodity,
          variety: (r.variety || "Standard").trim(),
          arrivalDate,
          minPrice,
          maxPrice,
          modalPrice,
        };
      })
      .filter((r) => r.modalPrice > 0 || r.maxPrice > 0);

    agmarknetCache.set(key, {
      records,
      expiresAt: Date.now() + MANDI_CACHE_TTL_MS,
    });
    return { ok: true, records };
  } catch {
    return { ok: false, records: [] };
  }
}

async function attachDistancesAndSort(
  records: MandiPriceRecord[],
  origin: ResolvedLookupPlace | null
): Promise<MandiLookupRecord[]> {
  // Deduplicate by market + commodity keeping latest arrival date
  const latestMap = new Map<string, MandiPriceRecord>();
  for (const r of records) {
    const k = `${r.market.toLowerCase()}|${r.district.toLowerCase()}|${r.commodity.toLowerCase()}`;
    const prev = latestMap.get(k);
    if (!prev || parseArrivalDate(r.arrivalDate) >= parseArrivalDate(prev.arrivalDate)) {
      latestMap.set(k, r);
    }
  }

  const deduped = Array.from(latestMap.values());

  // Resolve up to 6 unique market/district coordinates cleanly using cache
  const uniqueGeoQueries = new Map<string, string>();
  for (const rec of deduped.slice(0, 10)) {
    const key = `${rec.market}|${rec.district}|${rec.state}`;
    if (!uniqueGeoQueries.has(key) && uniqueGeoQueries.size < 6) {
      uniqueGeoQueries.set(
        key,
        [rec.market, rec.district, rec.state].filter(Boolean).join(", ")
      );
    }
  }

  const geoResults = new Map<string, ResolvedLookupPlace | null>();
  if (origin?.lat != null && origin.lon != null) {
    await Promise.all(
      Array.from(uniqueGeoQueries.entries()).map(async ([k, q]) => {
        geoResults.set(k, await geocodePlaceInIndia(q));
      })
    );
  }

  const enriched: MandiLookupRecord[] = deduped.map((rec) => {
    let distanceKm: number | null = null;
    if (origin?.lat != null && origin.lon != null) {
      const k = `${rec.market}|${rec.district}|${rec.state}`;
      const marketLoc = geoResults.get(k);
      if (marketLoc?.lat != null && marketLoc.lon != null) {
        distanceKm = haversineKm(
          origin.lat,
          origin.lon,
          marketLoc.lat,
          marketLoc.lon
        );
      }
    }
    return {
      ...rec,
      pricePerKg: Number((rec.modalPrice / 100).toFixed(2)),
      distanceKm,
    };
  });

  return enriched.sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null) {
      if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
    } else if (a.distanceKm !== null) {
      return -1;
    } else if (b.distanceKm !== null) {
      return 1;
    }
    const dateDiff =
      parseArrivalDate(b.arrivalDate) - parseArrivalDate(a.arrivalDate);
    if (dateDiff !== 0) return dateDiff;
    return b.modalPrice - a.modalPrice;
  });
}

export async function lookupMandiCropAtPlace(opts: {
  rawQuery?: string;
  crop: string;
  place: string;
}): Promise<MandiLookupResponse> {
  const { canonical, agmarknetAliases } = resolveCropAliases(opts.crop);
  const placeQuery = opts.place.trim();
  const displayQuery = opts.rawQuery?.trim() || `${canonical} from ${placeQuery}`;

  const resolvedPlace = await geocodePlaceInIndia(placeQuery);
  const apiKey = process.env.DATA_GOV_API_KEY?.trim();

  if (!apiKey) {
    return {
      query: displayQuery,
      parsed: { crop: canonical, place: placeQuery },
      matchLevel: "no_live_data",
      resolvedPlace,
      primaryRecord: null,
      nearbyMarkets: [],
      source: "AGMARKNET (data.gov.in)",
      notice:
        "Live AGMARKNET lookup requires DATA_GOV_API_KEY in .env.local.",
      updatedAt: new Date().toISOString(),
    };
  }

  const stateCandidates = resolvedPlace?.state
    ? getAgmarknetStateQueryCandidates(resolvedPlace.state)
    : [""];

  const placeLower = placeQuery.toLowerCase();
  const resolvedNameLower = resolvedPlace?.name.toLowerCase() ?? "";
  const districtLower = resolvedPlace?.district.toLowerCase() ?? "";

  let stateCommodityPool: MandiPriceRecord[] = [];
  let hadUpstreamOk = false;

  // Fetch state-level live rows for each commodity alias
  for (const stateCand of stateCandidates) {
    for (const alias of agmarknetAliases) {
      const res = await queryAgmarknetLive(
        apiKey,
        { state: stateCand, commodity: alias },
        80
      );
      if (res.ok) hadUpstreamOk = true;
      if (res.records.length > 0) {
        stateCommodityPool = [...stateCommodityPool, ...res.records];
      }
    }
    if (stateCommodityPool.length > 0) break;
  }

  // Tier 1: Exact Market Match inside state rows (or direct market filter)
  const exactMarketRows = stateCommodityPool.filter((r) => {
    const m = r.market.toLowerCase();
    return (
      m.includes(placeLower) ||
      (resolvedNameLower.length >= 3 && m.includes(resolvedNameLower))
    );
  });

  if (exactMarketRows.length > 0) {
    const sorted = await attachDistancesAndSort(exactMarketRows, resolvedPlace);
    const otherState = await attachDistancesAndSort(
      stateCommodityPool.filter((r) => !exactMarketRows.includes(r)),
      resolvedPlace
    );
    return {
      query: displayQuery,
      parsed: { crop: canonical, place: resolvedPlace?.name || placeQuery },
      matchLevel: "exact_market",
      resolvedPlace,
      primaryRecord: sorted[0] ?? null,
      nearbyMarkets: [...sorted.slice(1), ...otherState].slice(0, 4),
      source: "AGMARKNET (data.gov.in)",
      updatedAt: new Date().toISOString(),
    };
  }

  // Tier 2: Same District APMC Match
  if (districtLower) {
    let districtRows = stateCommodityPool.filter((r) => {
      const d = r.district.toLowerCase();
      return d.includes(districtLower) || districtLower.includes(d);
    });

    if (districtRows.length === 0) {
      for (const stateCand of stateCandidates) {
        for (const alias of agmarknetAliases) {
          const res = await queryAgmarknetLive(
            apiKey,
            {
              state: stateCand,
              district: resolvedPlace?.district,
              commodity: alias,
            },
            40
          );
          if (res.ok) hadUpstreamOk = true;
          districtRows = [...districtRows, ...res.records];
        }
        if (districtRows.length > 0) break;
      }
    }

    if (districtRows.length > 0) {
      const sorted = await attachDistancesAndSort(districtRows, resolvedPlace);
      const otherState = await attachDistancesAndSort(
        stateCommodityPool.filter((r) => !districtRows.includes(r)),
        resolvedPlace
      );
      return {
        query: displayQuery,
        parsed: { crop: canonical, place: resolvedPlace?.name || placeQuery },
        matchLevel: "district_apmc",
        resolvedPlace,
        primaryRecord: sorted[0] ?? null,
        nearbyMarkets: [...sorted.slice(1), ...otherState].slice(0, 4),
        source: "AGMARKNET (data.gov.in)",
        updatedAt: new Date().toISOString(),
      };
    }
  }

  // Tier 3: Nearest State / Regional APMC Match
  if (stateCommodityPool.length > 0) {
    const sorted = await attachDistancesAndSort(
      stateCommodityPool,
      resolvedPlace
    );
    return {
      query: displayQuery,
      parsed: { crop: canonical, place: resolvedPlace?.name || placeQuery },
      matchLevel: "state_regional",
      resolvedPlace,
      primaryRecord: sorted[0] ?? null,
      nearbyMarkets: sorted.slice(1, 5),
      source: "AGMARKNET (data.gov.in)",
      updatedAt: new Date().toISOString(),
    };
  }

  // No live state/district match today -> check All-India closest markets without inventing prices
  let nationalPool: MandiPriceRecord[] = [];
  for (const alias of agmarknetAliases.slice(0, 2)) {
    const natRes = await queryAgmarknetLive(apiKey, { commodity: alias }, 40);
    if (natRes.ok) hadUpstreamOk = true;
    nationalPool = [...nationalPool, ...natRes.records];
    if (nationalPool.length > 0) break;
  }

  const closestNational = await attachDistancesAndSort(
    nationalPool,
    resolvedPlace
  );

  return {
    query: displayQuery,
    parsed: { crop: canonical, place: resolvedPlace?.name || placeQuery },
    matchLevel: "no_live_data",
    resolvedPlace,
    primaryRecord: null,
    nearbyMarkets: closestNational.slice(0, 4),
    source: "AGMARKNET (data.gov.in)",
    notice: !hadUpstreamOk
      ? "AGMARKNET is temporarily unreachable right now. No live prices could be fetched."
      : `AGMARKNET reported 0 live rows for ${canonical} near ${
          resolvedPlace?.label || placeQuery
        } today.`,
    updatedAt: new Date().toISOString(),
  };
}

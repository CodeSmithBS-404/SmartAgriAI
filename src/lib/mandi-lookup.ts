import { resolveCropAliases } from "@/lib/cropPlaceParser";
import {
  matchesVariety,
  mergeVarieties,
  normalizeVarietyName,
} from "@/lib/cropVarieties";
import {
  getAgmarknetStateQueryCandidates,
  normalizeIndianStateName,
} from "@/lib/india-states";
import type { MandiPriceRecord } from "@/lib/types";

export interface MandiLookupRecord extends MandiPriceRecord {
  pricePerKg: number;
  distanceKm: number | null;
}

export interface OtherLocationMandiRecord extends MandiLookupRecord {
  priceDiffPerQtl: number;
  estNetGainPerQtl: number;
  scope: "nearby_district" | "regional_hub" | "state_hub" | "national";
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
  parsed: { crop: string; place: string; variety?: string | null };
  matchLevel:
    | "exact_market"
    | "district_apmc"
    | "state_regional"
    | "no_live_data";
  resolvedPlace: ResolvedLookupPlace | null;
  primaryRecord: MandiLookupRecord | null;
  nearbyMarkets: MandiLookupRecord[];
  otherLocations: OtherLocationMandiRecord[];
  availableVarieties: string[];
  selectedVariety: string | null;
  varietyFilteredMatch?: boolean;
  transportRatePerKm: number;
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

const NEIGHBORING_STATES: Record<string, string[]> = {
  "West Bengal": ["Bihar", "Jharkhand", "Assam", "Odisha"],
  Bihar: ["West Bengal", "Uttar Pradesh", "Jharkhand"],
  "Uttar Pradesh": ["Bihar", "Madhya Pradesh", "Haryana", "Uttarakhand"],
  Maharashtra: ["Madhya Pradesh", "Gujarat", "Karnataka"],
  Punjab: ["Haryana", "Rajasthan", "Himachal Pradesh"],
  Haryana: ["Punjab", "Uttar Pradesh", "Rajasthan"],
  Assam: ["West Bengal", "Meghalaya"],
  "Madhya Pradesh": ["Maharashtra", "Uttar Pradesh", "Rajasthan", "Gujarat"],
  Gujarat: ["Maharashtra", "Rajasthan", "Madhya Pradesh"],
  Rajasthan: ["Haryana", "Gujarat", "Madhya Pradesh"],
  Karnataka: ["Maharashtra", "Tamil Nadu", "Andhra Pradesh"],
  "Tamil Nadu": ["Karnataka", "Andhra Pradesh", "Kerala"],
};

const MANDI_HUB_COORDS: Record<string, [number, number]> = {
  panjipara: [26.153, 88.149],
  islampur: [26.266, 88.189],
  raiganj: [25.616, 88.125],
  kaliyaganj: [25.631, 88.316],
  "uttar dinajpur": [25.98, 88.15],
  siliguri: [26.7271, 88.3953],
  jalpaiguri: [26.5435, 88.7205],
  malda: [25.0108, 88.1411],
  kishanganj: [26.102, 87.945],
  purnia: [25.777, 87.475],
  katihar: [25.552, 87.568],
  patna: [25.5941, 85.1376],
  katwa: [23.643, 88.126],
  pandua: [23.077, 88.282],
  burdwan: [23.2324, 87.8615],
  bardhaman: [23.2324, 87.8615],
  "purba bardhaman": [23.2324, 87.8615],
  kolkata: [22.5726, 88.3639],
  sealdah: [22.567, 88.371],
  barasat: [22.722, 88.481],
  bethuadahari: [23.61, 88.38],
  nadia: [23.471, 88.556],
  murshidabad: [24.175, 88.28],
  hooghly: [22.908, 88.397],
  howrah: [22.5958, 88.2636],
  coochbehar: [26.324, 89.446],
  "cooch behar": [26.324, 89.446],
  alipurduar: [26.489, 89.527],
  darjeeling: [27.041, 88.266],
  asansol: [23.6739, 86.9524],
  durgapur: [23.5204, 87.3119],
  medinipur: [22.425, 87.319],
  midnapore: [22.425, 87.319],
  bankura: [23.231, 87.078],
  birbhum: [23.909, 87.526],
  purulia: [23.332, 86.364],
  bhagalpur: [25.2425, 86.9842],
  muzaffarpur: [26.1197, 85.391],
  gaya: [24.7914, 85.0002],
  ranchi: [23.3441, 85.3096],
  guwahati: [26.1445, 91.7362],
  bhubaneswar: [20.2961, 85.8245],
  cuttack: [20.4625, 85.883],
  lucknow: [26.8467, 80.9462],
  kanpur: [26.4499, 80.3319],
  agra: [27.1767, 78.0081],
  varanasi: [25.3176, 82.9739],
  indore: [22.7196, 75.8577],
  bhopal: [23.2599, 77.4126],
  nashik: [19.9975, 73.7898],
  lasalgaon: [20.143, 74.222],
  pune: [18.5204, 73.8567],
  azadpur: [28.707, 77.179],
  delhi: [28.7041, 77.1025],
  ludhiana: [30.901, 75.8573],
  amritsar: [31.634, 74.8723],
  karnal: [29.6857, 76.9905],
  jaipur: [26.9124, 75.7873],
  bengaluru: [12.9716, 77.5946],
  chennai: [13.0827, 80.2707],
};

function lookupKnownHubCoords(market: string, district: string): [number, number] | null {
  const m = market.toLowerCase();
  const d = district.toLowerCase();
  for (const [key, coords] of Object.entries(MANDI_HUB_COORDS)) {
    if (m.includes(key) || d.includes(key)) {
      return coords;
    }
  }
  return null;
}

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
  origin: ResolvedLookupPlace | null,
  options?: { keepDistinctVarieties?: boolean; maxGeocode?: number }
): Promise<MandiLookupRecord[]> {
  // Deduplicate keeping latest arrival date
  const latestMap = new Map<string, MandiPriceRecord>();
  for (const r of records) {
    const varPart = options?.keepDistinctVarieties
      ? `|${(r.variety || "Standard").toLowerCase()}`
      : "";
    const k = `${r.market.toLowerCase()}|${r.district.toLowerCase()}|${r.commodity.toLowerCase()}${varPart}`;
    const prev = latestMap.get(k);
    if (!prev || parseArrivalDate(r.arrivalDate) >= parseArrivalDate(prev.arrivalDate)) {
      latestMap.set(k, r);
    }
  }

  const deduped = Array.from(latestMap.values());

  // Resolve up to maxGeocode unique market/district coordinates not already in fast seed map
  const maxGeo = options?.maxGeocode ?? 10;
  const uniqueGeoQueries = new Map<string, string>();
  for (const rec of deduped.slice(0, 24)) {
    const seed = lookupKnownHubCoords(rec.market, rec.district);
    if (seed) continue;
    const key = `${rec.market}|${rec.district}|${rec.state}`;
    if (!uniqueGeoQueries.has(key) && uniqueGeoQueries.size < maxGeo) {
      uniqueGeoQueries.set(
        key,
        [rec.market, rec.district, rec.state].filter(Boolean).join(", ")
      );
    }
  }

  const geoResults = new Map<string, ResolvedLookupPlace | null>();
  if (origin?.lat != null && origin.lon != null && uniqueGeoQueries.size > 0) {
    await Promise.all(
      Array.from(uniqueGeoQueries.entries()).map(async ([k, q]) => {
        geoResults.set(k, await geocodePlaceInIndia(q));
      })
    );
  }

  const enriched: MandiLookupRecord[] = deduped.map((rec) => {
    let distanceKm: number | null = null;
    if (origin?.lat != null && origin.lon != null) {
      const seed = lookupKnownHubCoords(rec.market, rec.district);
      if (seed) {
        distanceKm = haversineKm(origin.lat, origin.lon, seed[0], seed[1]);
      } else {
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

function buildOtherLocationsMatrix(opts: {
  pool: MandiLookupRecord[];
  primary: MandiLookupRecord | null;
  resolvedPlace: ResolvedLookupPlace | null;
  transportRatePerKm: number;
  limit?: number;
}): OtherLocationMandiRecord[] {
  const { pool, primary, resolvedPlace, transportRatePerKm, limit = 12 } = opts;
  const baselineModal =
    primary?.modalPrice ||
    (pool.length > 0
      ? Math.round(
          pool.reduce((sum, item) => sum + item.modalPrice, 0) / pool.length
        )
      : 0);

  const originDistrict = (resolvedPlace?.district || "").toLowerCase();
  const originState = (resolvedPlace?.state || "").toLowerCase();

  // Exclude exact same market + variety as primary card, deduplicate by market + variety
  const seen = new Set<string>();
  const others: OtherLocationMandiRecord[] = [];

  for (const rec of pool) {
    if (
      primary &&
      rec.market.toLowerCase() === primary.market.toLowerCase() &&
      rec.variety.toLowerCase() === primary.variety.toLowerCase()
    ) {
      continue;
    }
    const dedupKey = `${rec.market.toLowerCase()}|${rec.district.toLowerCase()}|${normalizeVarietyName(
      rec.variety,
      rec.commodity
    ).toLowerCase()}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const priceDiffPerQtl =
      baselineModal > 0 ? Math.round(rec.modalPrice - baselineModal) : 0;
    const transportCost =
      rec.distanceKm != null
        ? Math.round(rec.distanceKm * transportRatePerKm)
        : 0;
    const estNetGainPerQtl = priceDiffPerQtl - transportCost;

    const recDistrict = rec.district.toLowerCase();
    const recState = rec.state.toLowerCase();
    let scope: OtherLocationMandiRecord["scope"] = "national";
    if (
      (originDistrict && recDistrict.includes(originDistrict)) ||
      (rec.distanceKm != null && rec.distanceKm <= 120)
    ) {
      scope = "nearby_district";
    } else if (originState && recState === originState) {
      scope = "state_hub";
    } else if (
      (rec.distanceKm != null && rec.distanceKm <= 500) ||
      (originState &&
        (NEIGHBORING_STATES[resolvedPlace?.state || ""] || [])
          .map((s) => s.toLowerCase())
          .includes(recState))
    ) {
      scope = "regional_hub";
    }

    others.push({
      ...rec,
      priceDiffPerQtl,
      estNetGainPerQtl,
      scope,
    });
  }

  return others
    .sort((a, b) => b.estNetGainPerQtl - a.estNetGainPerQtl || b.modalPrice - a.modalPrice)
    .slice(0, limit);
}

export async function lookupMandiCropAtPlace(opts: {
  rawQuery?: string;
  crop: string;
  place: string;
  variety?: string | null;
  transportRatePerKm?: number;
}): Promise<MandiLookupResponse> {
  const { canonical, agmarknetAliases, variety: inferredVariety } =
    resolveCropAliases(opts.crop);
  const selectedVariety =
    opts.variety && opts.variety.toLowerCase() !== "all"
      ? opts.variety.trim()
      : inferredVariety || null;
  const transportRatePerKm =
    typeof opts.transportRatePerKm === "number" &&
    Number.isFinite(opts.transportRatePerKm) &&
    opts.transportRatePerKm >= 0
      ? opts.transportRatePerKm
      : 2;

  const placeQuery = opts.place.trim();
  const displayQuery =
    opts.rawQuery?.trim() ||
    `${selectedVariety ? `${selectedVariety} ` : ""}${canonical} from ${placeQuery}`;

  const resolvedPlace = await geocodePlaceInIndia(placeQuery);
  const apiKey = process.env.DATA_GOV_API_KEY?.trim();

  if (!apiKey) {
    return {
      query: displayQuery,
      parsed: {
        crop: canonical,
        place: placeQuery,
        variety: selectedVariety,
      },
      matchLevel: "no_live_data",
      resolvedPlace,
      primaryRecord: null,
      nearbyMarkets: [],
      otherLocations: [],
      availableVarieties: mergeVarieties(canonical, []),
      selectedVariety,
      transportRatePerKm,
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
  let neighborCommodityPool: MandiPriceRecord[] = [];
  let hadUpstreamOk = false;

  // Fetch state-level live rows for each commodity alias
  for (const stateCand of stateCandidates) {
    const batch = await Promise.all(
      agmarknetAliases.map((alias) =>
        queryAgmarknetLive(apiKey, { state: stateCand, commodity: alias }, 100)
      )
    );
    for (const res of batch) {
      if (res.ok) hadUpstreamOk = true;
      if (res.records.length > 0) {
        stateCommodityPool = [...stateCommodityPool, ...res.records];
      }
    }
    if (stateCommodityPool.length > 0) break;
  }

  // Parallel regional / neighboring state wholesale hub discovery (e.g. Bihar + Kolkata/Siliguri/Malda)
  const neighborStateList = resolvedPlace?.state
    ? NEIGHBORING_STATES[resolvedPlace.state]?.slice(0, 2) ?? []
    : [];
  if (neighborStateList.length > 0) {
    const aliasSlice = agmarknetAliases.slice(0, 2);
    const neighborResults = await Promise.all(
      neighborStateList.flatMap((nState) =>
        aliasSlice.map((alias) =>
          queryAgmarknetLive(apiKey, { state: nState, commodity: alias }, 60)
        )
      )
    );
    for (const res of neighborResults) {
      if (res.ok) hadUpstreamOk = true;
      if (res.records.length > 0) {
        neighborCommodityPool = [...neighborCommodityPool, ...res.records];
      }
    }
  }

  // Also grab a small national slice if local + neighbor pool has fewer than 8 markets
  let nationalExtraPool: MandiPriceRecord[] = [];
  if (stateCommodityPool.length + neighborCommodityPool.length < 10) {
    const natBatches = await Promise.all(
      agmarknetAliases
        .slice(0, 2)
        .map((alias) => queryAgmarknetLive(apiKey, { commodity: alias }, 60))
    );
    for (const natRes of natBatches) {
      if (natRes.ok) hadUpstreamOk = true;
      nationalExtraPool = [...nationalExtraPool, ...natRes.records];
    }
  }

  const allCombinedRaw = [
    ...stateCommodityPool,
    ...neighborCommodityPool,
    ...nationalExtraPool,
  ].map((rec) => ({
    ...rec,
    variety: normalizeVarietyName(rec.variety, canonical) || rec.variety,
  }));

  const liveVarietyStrings = allCombinedRaw
    .map((r) => r.variety)
    .filter(Boolean);
  const availableVarieties = mergeVarieties(canonical, liveVarietyStrings);

  // Filter by variety if user asked for a specific variety
  let varietyFilteredMatch = false;
  const filterByVar = (rows: MandiPriceRecord[]) => {
    if (!selectedVariety) return rows;
    const matched = rows.filter((r) =>
      matchesVariety(r.variety, selectedVariety, canonical)
    );
    if (matched.length > 0) {
      varietyFilteredMatch = true;
      return matched;
    }
    return rows;
  };

  const statePoolFiltered = filterByVar(
    stateCommodityPool.map((rec) => ({
      ...rec,
      variety: normalizeVarietyName(rec.variety, canonical) || rec.variety,
    }))
  );
  const combinedPoolFiltered = filterByVar(allCombinedRaw);

  // Tier 1: Exact Market Match inside state rows
  const exactMarketRows = statePoolFiltered.filter((r) => {
    const m = r.market.toLowerCase();
    return (
      m.includes(placeLower) ||
      (resolvedNameLower.length >= 3 && m.includes(resolvedNameLower))
    );
  });

  if (exactMarketRows.length > 0) {
    const sortedPrimary = await attachDistancesAndSort(
      exactMarketRows,
      resolvedPlace,
      { keepDistinctVarieties: true }
    );
    const primaryRecord = sortedPrimary[0] ?? null;
    const otherPoolSorted = await attachDistancesAndSort(
      combinedPoolFiltered,
      resolvedPlace,
      { keepDistinctVarieties: !selectedVariety, maxGeocode: 12 }
    );
    const otherLocations = buildOtherLocationsMatrix({
      pool: otherPoolSorted,
      primary: primaryRecord,
      resolvedPlace,
      transportRatePerKm,
    });
    return {
      query: displayQuery,
      parsed: {
        crop: canonical,
        place: resolvedPlace?.name || placeQuery,
        variety: selectedVariety,
      },
      matchLevel: "exact_market",
      resolvedPlace,
      primaryRecord,
      nearbyMarkets: otherLocations.slice(0, 4),
      otherLocations,
      availableVarieties,
      selectedVariety,
      varietyFilteredMatch,
      transportRatePerKm,
      source: "AGMARKNET (data.gov.in)",
      updatedAt: new Date().toISOString(),
    };
  }

  // Tier 2: Same District APMC Match
  if (districtLower) {
    let districtRows = statePoolFiltered.filter((r) => {
      const d = r.district.toLowerCase();
      return d.includes(districtLower) || districtLower.includes(d);
    });

    if (districtRows.length === 0) {
      for (const stateCand of stateCandidates) {
        const batch = await Promise.all(
          agmarknetAliases.map((alias) =>
            queryAgmarknetLive(
              apiKey,
              {
                state: stateCand,
                district: resolvedPlace?.district,
                commodity: alias,
              },
              50
            )
          )
        );
        for (const res of batch) {
          if (res.ok) hadUpstreamOk = true;
          districtRows = [...districtRows, ...res.records];
        }
        if (districtRows.length > 0) break;
      }
      districtRows = filterByVar(districtRows);
    }

    if (districtRows.length > 0) {
      const sortedPrimary = await attachDistancesAndSort(
        districtRows,
        resolvedPlace,
        { keepDistinctVarieties: true }
      );
      const primaryRecord = sortedPrimary[0] ?? null;
      const otherPoolSorted = await attachDistancesAndSort(
        combinedPoolFiltered,
        resolvedPlace,
        { keepDistinctVarieties: !selectedVariety, maxGeocode: 12 }
      );
      const otherLocations = buildOtherLocationsMatrix({
        pool: otherPoolSorted,
        primary: primaryRecord,
        resolvedPlace,
        transportRatePerKm,
      });
      return {
        query: displayQuery,
        parsed: {
          crop: canonical,
          place: resolvedPlace?.name || placeQuery,
          variety: selectedVariety,
        },
        matchLevel: "district_apmc",
        resolvedPlace,
        primaryRecord,
        nearbyMarkets: otherLocations.slice(0, 4),
        otherLocations,
        availableVarieties,
        selectedVariety,
        transportRatePerKm,
        source: "AGMARKNET (data.gov.in)",
        updatedAt: new Date().toISOString(),
      };
    }
  }

  // Tier 3: Nearest State / Regional APMC Match
  if (statePoolFiltered.length > 0) {
    const sortedPrimary = await attachDistancesAndSort(
      statePoolFiltered,
      resolvedPlace,
      { keepDistinctVarieties: !selectedVariety, maxGeocode: 12 }
    );
    const primaryRecord = sortedPrimary[0] ?? null;
    const otherPoolSorted = await attachDistancesAndSort(
      combinedPoolFiltered,
      resolvedPlace,
      { keepDistinctVarieties: !selectedVariety, maxGeocode: 12 }
    );
    const otherLocations = buildOtherLocationsMatrix({
      pool: otherPoolSorted,
      primary: primaryRecord,
      resolvedPlace,
      transportRatePerKm,
    });
    return {
      query: displayQuery,
      parsed: {
        crop: canonical,
        place: resolvedPlace?.name || placeQuery,
        variety: selectedVariety,
      },
      matchLevel: "state_regional",
      resolvedPlace,
      primaryRecord,
      nearbyMarkets: otherLocations.slice(0, 4),
      otherLocations,
      availableVarieties,
      selectedVariety,
      varietyFilteredMatch,
      transportRatePerKm,
      source: "AGMARKNET (data.gov.in)",
      updatedAt: new Date().toISOString(),
    };
  }

  // No live state/district match today -> check All-India closest markets without inventing prices
  const closestNational = await attachDistancesAndSort(
    filterByVar(allCombinedRaw),
    resolvedPlace,
    { keepDistinctVarieties: !selectedVariety, maxGeocode: 10 }
  );
  const otherLocations = buildOtherLocationsMatrix({
    pool: closestNational,
    primary: null,
    resolvedPlace,
    transportRatePerKm,
  });

  return {
    query: displayQuery,
    parsed: {
      crop: canonical,
      place: resolvedPlace?.name || placeQuery,
      variety: selectedVariety,
    },
    matchLevel: "no_live_data",
    resolvedPlace,
    primaryRecord: null,
    nearbyMarkets: otherLocations.slice(0, 4),
    otherLocations,
    availableVarieties,
    selectedVariety,
    transportRatePerKm,
    source: "AGMARKNET (data.gov.in)",
    notice: !hadUpstreamOk
      ? "AGMARKNET is temporarily unreachable right now. No live prices could be fetched."
      : `AGMARKNET reported 0 live rows for ${canonical} near ${
          resolvedPlace?.label || placeQuery
        } today.`,
    updatedAt: new Date().toISOString(),
  };
}

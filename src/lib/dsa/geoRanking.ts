import { lookupMspBenchmark } from "@/lib/mspData";
import type { ColdStorageFacility, MandiPriceRecord } from "@/lib/types";

export type MandiSortMode = "best" | "nearest" | "net" | "modal";

export type MandiRankBadge = "Best Match" | "Nearby" | "Best Net" | null;

export interface RankedMandiItem<T extends MandiPriceRecord = MandiPriceRecord> {
  record: T;
  distanceKm: number | null;
  netPriceQtl: number;
  compositeScore: number;
  badge: MandiRankBadge;
}

/**
 * Great-circle Haversine distance in kilometers.
 */
export function haversineKm(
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

export const INDIAN_APMC_COORDS: Record<string, { lat: number; lon: number }> = {
  // West Bengal
  siliguri: { lat: 26.7271, lon: 88.3953 },
  matigara: { lat: 26.7204, lon: 88.3688 },
  darjeeling: { lat: 27.036, lon: 88.2627 },
  panjipara: { lat: 26.271, lon: 88.149 },
  islampur: { lat: 26.2653, lon: 88.1912 },
  raiganj: { lat: 25.6167, lon: 88.1167 },
  "uttar dinajpur": { lat: 25.95, lon: 88.12 },
  malda: { lat: 25.0108, lon: 88.1411 },
  jalpaiguri: { lat: 26.5435, lon: 88.7205 },
  dhupguri: { lat: 26.583, lon: 89.016 },
  "cooch behar": { lat: 26.3452, lon: 89.4482 },
  alipurduar: { lat: 26.4918, lon: 89.5271 },
  bardhaman: { lat: 23.2324, lon: 87.8615 },
  burdwan: { lat: 23.2324, lon: 87.8615 },
  memari: { lat: 23.175, lon: 88.097 },
  kalna: { lat: 23.217, lon: 88.367 },
  hooghly: { lat: 22.9012, lon: 88.3899 },
  tarakeswar: { lat: 22.888, lon: 88.015 },
  murshidabad: { lat: 24.1759, lon: 88.2802 },
  nadia: { lat: 23.471, lon: 88.5565 },
  krishnanagar: { lat: 23.4013, lon: 88.5021 },
  bankura: { lat: 23.2313, lon: 87.0784 },
  midnapore: { lat: 22.4257, lon: 87.3199 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  barasat: { lat: 22.7228, lon: 88.4806 },

  // Bihar
  patna: { lat: 25.5941, lon: 85.1376 },
  purnia: { lat: 25.7771, lon: 87.4753 },
  gulabbagh: { lat: 25.7771, lon: 87.508 },
  kishanganj: { lat: 26.1022, lon: 87.9444 },
  katihar: { lat: 25.552, lon: 87.5719 },
  araria: { lat: 26.1489, lon: 87.4565 },
  muzaffarpur: { lat: 26.1197, lon: 85.391 },
  darbhanga: { lat: 26.1542, lon: 85.8918 },
  bhagalpur: { lat: 25.2425, lon: 86.9842 },
  gaya: { lat: 24.7914, lon: 85.0002 },
  begusarai: { lat: 25.4182, lon: 86.1272 },
  samastipur: { lat: 25.8629, lon: 85.781 },

  // Assam
  guwahati: { lat: 26.1445, lon: 91.7362 },
  nagaon: { lat: 26.3464, lon: 92.684 },
  jorhat: { lat: 26.7509, lon: 94.2037 },
  dibrugarh: { lat: 27.4728, lon: 94.912 },
  silchar: { lat: 24.8333, lon: 92.7789 },
  barpeta: { lat: 26.3229, lon: 91.0063 },
  tezpur: { lat: 26.6528, lon: 92.7926 },

  // Odisha
  cuttack: { lat: 20.4625, lon: 85.883 },
  bhubaneswar: { lat: 20.2961, lon: 85.8245 },
  sambalpur: { lat: 21.4669, lon: 83.9812 },
  bargarh: { lat: 21.3354, lon: 83.6186 },
  balasore: { lat: 21.4934, lon: 86.9135 },
  berhampur: { lat: 19.315, lon: 84.7941 },

  // Uttar Pradesh
  lucknow: { lat: 26.8467, lon: 80.9462 },
  varanasi: { lat: 25.3176, lon: 82.9739 },
  agra: { lat: 27.1767, lon: 78.0081 },
  kanpur: { lat: 26.4499, lon: 80.3319 },
  meerut: { lat: 28.9845, lon: 77.7064 },
  prayagraj: { lat: 25.4358, lon: 81.8463 },
  gorakhpur: { lat: 26.7606, lon: 83.3732 },
  bareilly: { lat: 28.367, lon: 79.4304 },
  aligarh: { lat: 27.8974, lon: 78.088 },
  saharanpur: { lat: 29.968, lon: 77.5552 },

  // Punjab & Haryana
  ludhiana: { lat: 30.901, lon: 75.8573 },
  khanna: { lat: 30.7071, lon: 76.217 },
  amritsar: { lat: 31.634, lon: 74.8723 },
  jalandhar: { lat: 31.326, lon: 75.5762 },
  patiala: { lat: 30.3398, lon: 76.3869 },
  bathinda: { lat: 30.211, lon: 74.9455 },
  moga: { lat: 30.8165, lon: 75.1717 },
  karnal: { lat: 29.6857, lon: 76.9905 },
  hisar: { lat: 29.1492, lon: 75.7217 },
  ambala: { lat: 30.3782, lon: 76.7767 },
  kurukshetra: { lat: 29.9695, lon: 76.8783 },
  sirsa: { lat: 29.5321, lon: 75.0318 },

  // Maharashtra, MP, Gujarat, Rajasthan & South
  nashik: { lat: 19.9975, lon: 73.7898 },
  lasalgaon: { lat: 20.145, lon: 74.228 },
  pune: { lat: 18.5204, lon: 73.8567 },
  nagpur: { lat: 21.1458, lon: 79.0882 },
  solapur: { lat: 17.6599, lon: 75.9064 },
  kolhapur: { lat: 16.705, lon: 74.2433 },
  indore: { lat: 22.7196, lon: 75.8577 },
  bhopal: { lat: 23.2599, lon: 77.4126 },
  ujjain: { lat: 23.1765, lon: 75.7885 },
  jabalpur: { lat: 23.1815, lon: 79.9864 },
  neemuch: { lat: 24.4764, lon: 74.8624 },
  rajkot: { lat: 22.3039, lon: 70.8022 },
  unjha: { lat: 23.8037, lon: 72.3907 },
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  kota: { lat: 25.2138, lon: 75.8648 },
  bikaner: { lat: 28.0229, lon: 73.3119 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  mysuru: { lat: 12.2958, lon: 76.6394 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  coimbatore: { lat: 11.0168, lon: 76.9558 },
  guntur: { lat: 16.3067, lon: 80.4365 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  warangal: { lat: 17.9689, lon: 79.5941 },
};

const STATE_CAPITAL_COORDS: Record<string, { lat: number; lon: number }> = {
  "west bengal": { lat: 22.5726, lon: 88.3639 },
  bihar: { lat: 25.5941, lon: 85.1376 },
  assam: { lat: 26.1445, lon: 91.7362 },
  odisha: { lat: 20.2961, lon: 85.8245 },
  "uttar pradesh": { lat: 26.8467, lon: 80.9462 },
  punjab: { lat: 30.901, lon: 75.8573 },
  haryana: { lat: 29.6857, lon: 76.9905 },
  maharashtra: { lat: 19.076, lon: 72.8777 },
  "madhya pradesh": { lat: 23.2599, lon: 77.4126 },
  gujarat: { lat: 23.0225, lon: 72.5714 },
  rajasthan: { lat: 26.9124, lon: 75.7873 },
  karnataka: { lat: 12.9716, lon: 77.5946 },
  "tamil nadu": { lat: 13.0827, lon: 80.2707 },
  "andhra pradesh": { lat: 16.5062, lon: 80.648 },
  telangana: { lat: 17.385, lon: 78.4867 },
};

export function resolveMandiLocationCoords(
  market?: string,
  district?: string,
  state?: string
): { lat: number; lon: number } | null {
  const candidates = [market, district]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) =>
      v
        .toLowerCase()
        .replace(/\s+(apmc|mandi|market|sub market yard|yard|\(.*?\))$/gi, "")
        .trim()
    );

  for (const cand of candidates) {
    if (INDIAN_APMC_COORDS[cand]) return INDIAN_APMC_COORDS[cand];
    for (const [key, coords] of Object.entries(INDIAN_APMC_COORDS)) {
      if (cand.includes(key) || key.includes(cand)) {
        return coords;
      }
    }
  }

  const st = (state || "").trim().toLowerCase();
  if (st && STATE_CAPITAL_COORDS[st]) {
    return STATE_CAPITAL_COORDS[st];
  }

  return null;
}

function getArrivalFreshnessScore(arrivalDate?: string): number {
  if (!arrivalDate) return 0.4;
  const parts = arrivalDate.split(/[/-]/);
  let parsedMs = Date.parse(arrivalDate);
  if (Number.isNaN(parsedMs) && parts.length === 3) {
    const [d, m, y] = parts.map((p) => Number(p));
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 2020) {
      parsedMs = new Date(y, m - 1, d).getTime();
    }
  }
  if (Number.isNaN(parsedMs)) return 0.5;
  const ageDays = Math.max(0, (Date.now() - parsedMs) / 86_400_000);
  if (ageDays <= 1) return 1;
  if (ageDays <= 3) return 0.85;
  if (ageDays <= 7) return 0.65;
  return 0.35;
}

/**
 * Multi-Criteria Mandi Ranking:
 *   55% Normalized Net Realization Price
 *   35% Inverse Haversine Proximity Score
 *   10% Freshness + MSP Bonus
 */
export function rankMandiRecords<T extends MandiPriceRecord>(
  records: readonly T[],
  options: {
    userLat: number;
    userLon: number;
    sortMode: MandiSortMode;
    getNetQtl?: (rec: T) => number;
    getDistanceKm?: (rec: T) => number | null;
  }
): Array<RankedMandiItem<T>> {
  if (records.length === 0) return [];

  const { userLat, userLon, sortMode, getNetQtl, getDistanceKm } = options;

  const baseItems = records.map((rec) => {
    const explicitDist = getDistanceKm?.(rec);
    let distanceKm: number | null =
      typeof explicitDist === "number" && Number.isFinite(explicitDist)
        ? explicitDist
        : null;

    if (distanceKm === null && Number.isFinite(userLat) && Number.isFinite(userLon)) {
      const coords = resolveMandiLocationCoords(rec.market, rec.district, rec.state);
      if (coords) {
        distanceKm = Math.round(haversineKm(userLat, userLon, coords.lat, coords.lon));
      }
    }

    const netPriceQtl = getNetQtl ? getNetQtl(rec) : rec.modalPrice;
    return { record: rec, distanceKm, netPriceQtl };
  });

  let minNet = Infinity;
  let maxNet = -Infinity;
  for (const item of baseItems) {
    if (item.netPriceQtl < minNet) minNet = item.netPriceQtl;
    if (item.netPriceQtl > maxNet) maxNet = item.netPriceQtl;
  }
  const netSpan = Math.max(1, maxNet - minNet);

  let bestCompositeIdx = 0;
  let bestNetIdx = 0;
  let nearestIdx = -1;

  const scored: Array<RankedMandiItem<T>> = baseItems.map((item, idx) => {
    const netNorm =
      maxNet === minNet ? 0.7 : (item.netPriceQtl - minNet) / netSpan;
    const proximityScore =
      item.distanceKm !== null ? 1 / (1 + item.distanceKm / 75) : 0.3;

    const msp = lookupMspBenchmark(item.record.commodity);
    const mspBonus =
      msp && item.record.modalPrice >= msp.mspPerQtl ? 0.5 : 0.15;
    const freshness = getArrivalFreshnessScore(item.record.arrivalDate) * 0.5;
    const bonusNorm = Math.min(1, mspBonus + freshness);

    const compositeScore = Number(
      (netNorm * 0.55 + proximityScore * 0.35 + bonusNorm * 0.1).toFixed(4)
    );

    if (item.netPriceQtl > baseItems[bestNetIdx].netPriceQtl) {
      bestNetIdx = idx;
    }
    if (
      item.distanceKm !== null &&
      (nearestIdx === -1 ||
        item.distanceKm < (baseItems[nearestIdx].distanceKm ?? Infinity))
    ) {
      nearestIdx = idx;
    }

    return {
      record: item.record,
      distanceKm: item.distanceKm,
      netPriceQtl: item.netPriceQtl,
      compositeScore,
      badge: null,
    };
  });

  for (let i = 1; i < scored.length; i++) {
    if (scored[i].compositeScore > scored[bestCompositeIdx].compositeScore) {
      bestCompositeIdx = i;
    }
  }

  if (scored.length > 0) {
    scored[bestCompositeIdx].badge = "Best Match";
    if (bestNetIdx !== bestCompositeIdx) {
      scored[bestNetIdx].badge = "Best Net";
    }
    if (
      nearestIdx !== -1 &&
      nearestIdx !== bestCompositeIdx &&
      nearestIdx !== bestNetIdx &&
      (scored[nearestIdx].distanceKm ?? 999) <= 150
    ) {
      scored[nearestIdx].badge = "Nearby";
    }
  }

  const sorted = [...scored];
  if (sortMode === "nearest") {
    sorted.sort((a, b) => {
      if (a.distanceKm !== null && b.distanceKm !== null) {
        if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
      } else if (a.distanceKm !== null) {
        return -1;
      } else if (b.distanceKm !== null) {
        return 1;
      }
      return b.netPriceQtl - a.netPriceQtl;
    });
  } else if (sortMode === "net") {
    sorted.sort((a, b) => b.netPriceQtl - a.netPriceQtl);
  } else if (sortMode === "modal") {
    sorted.sort((a, b) => b.record.modalPrice - a.record.modalPrice);
  } else {
    sorted.sort((a, b) => b.compositeScore - a.compositeScore);
  }

  return sorted;
}

/**
 * Recomputes Haversine distances from active user coordinates and returns
 * Top-K cold storage hubs sorted strictly nearest-first.
 */
export function sortColdStoragesByDistance(
  facilities: readonly ColdStorageFacility[],
  userLat: number,
  userLon: number,
  topK?: number
): ColdStorageFacility[] {
  const enriched = facilities.map((fac) => {
    const computedDist =
      Number.isFinite(userLat) &&
      Number.isFinite(userLon) &&
      Number.isFinite(fac.lat) &&
      Number.isFinite(fac.lon)
        ? Number(haversineKm(userLat, userLon, fac.lat, fac.lon).toFixed(1))
        : fac.distanceKm;
    return {
      ...fac,
      distanceKm: computedDist,
    };
  });

  enriched.sort((a, b) => a.distanceKm - b.distanceKm);
  return typeof topK === "number" && topK > 0
    ? enriched.slice(0, topK)
    : enriched;
}

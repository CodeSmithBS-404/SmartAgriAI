import { NextRequest, NextResponse } from "next/server";
import { resolveCropAliases } from "@/lib/cropPlaceParser";
import {
  getAgmarknetStateQueryCandidates,
  normalizeIndianStateName,
} from "@/lib/india-states";
import { getCuratedMandiFallback } from "@/lib/mandi-fallback";
import type {
  MandiPriceRecord,
  MandiPricesResponse,
  MandiTrendPoint,
} from "@/lib/types";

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

interface DataGovResponse {
  records?: DataGovRecord[];
  total?: number;
  message?: string;
  error?: string;
}

const AGMARKNET_RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";
const SERVER_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REQUEST_TIMEOUT_MS = 8000; // 8 seconds

const serverCache = new Map<
  string,
  { payload: MandiPricesResponse; expiresAt: number }
>();

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function parseArrivalDate(dateStr: string): number {
  const parts = dateStr.split(/[/-]/);
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    if (d && m && y) {
      return new Date(y, m - 1, d).getTime();
    }
  }
  return Date.parse(dateStr) || 0;
}

function buildTrend7d(records: MandiPriceRecord[]): MandiTrendPoint[] {
  if (records.length === 0) return [];

  const primaryCommodity = records[0].commodity.toLowerCase();
  const matching = records.filter(
    (r) => r.commodity.toLowerCase() === primaryCommodity
  );
  const source = matching.length > 0 ? matching : records;

  const byDate = new Map<string, MandiPriceRecord[]>();
  for (const r of source) {
    const key = r.arrivalDate || "Latest";
    const list = byDate.get(key) ?? [];
    list.push(r);
    byDate.set(key, list);
  }

  return Array.from(byDate.entries())
    .sort((a, b) => parseArrivalDate(a[0]) - parseArrivalDate(b[0]))
    .slice(-7)
    .map(([date, items]) => ({
      date,
      minPrice: Math.round(
        items.reduce((sum, i) => sum + i.minPrice, 0) / items.length
      ),
      modalPrice: Math.round(
        items.reduce((sum, i) => sum + i.modalPrice, 0) / items.length
      ),
      maxPrice: Math.round(
        items.reduce((sum, i) => sum + i.maxPrice, 0) / items.length
      ),
      marketsCount: items.length,
    }));
}

async function fetchWithRetry(url: string): Promise<Response> {
  const headers: Record<string, string> = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    Accept: "application/json",
  };

  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "GET",
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      return res;
    } catch (err) {
      lastError = err;
      console.warn(`[AGMARKNET] Fetch attempt ${attempt} failed:`, {
        message: err instanceof Error ? err.message : String(err),
      });
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  throw lastError;
}

function normalizeRecords(rawRecords: DataGovRecord[]): MandiPriceRecord[] {
  return rawRecords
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
}

function buildAgmarknetUrl(
  apiKey: string,
  filters: { state: string; district: string; commodity: string; market: string }
): string {
  const url = new URL(
    `https://api.data.gov.in/resource/${AGMARKNET_RESOURCE_ID}`
  );
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "60");

  if (filters.state) {
    // Keep canonical/alias casing exact (e.g. "NCT of Delhi", "Jammu and Kashmir")
    url.searchParams.set("filters[state]", filters.state.trim());
  }
  if (filters.district) {
    url.searchParams.set("filters[district]", toTitleCase(filters.district));
  }
  if (filters.commodity) {
    url.searchParams.set("filters[commodity]", filters.commodity.trim());
  }
  if (filters.market) {
    url.searchParams.set("filters[market]", toTitleCase(filters.market));
  }
  return url.toString();
}

async function queryAgmarknet(
  apiKey: string,
  filters: { state: string; district: string; commodity: string; market: string }
): Promise<{
  ok: boolean;
  records: MandiPriceRecord[];
  total: number;
  error?: string;
}> {
  const commodityAliases = filters.commodity.trim()
    ? resolveCropAliases(filters.commodity).agmarknetAliases
    : [""];

  const batches = await Promise.all(
    commodityAliases.slice(0, 3).map(async (alias) => {
      const res = await fetchWithRetry(
        buildAgmarknetUrl(apiKey, { ...filters, commodity: alias })
      );
      if (!res.ok) {
        return {
          ok: false,
          records: [] as MandiPriceRecord[],
          total: 0,
          error: `HTTP ${res.status}`,
        };
      }
      const data = (await res.json()) as DataGovResponse;
      if (data.error) {
        return {
          ok: false,
          records: [] as MandiPriceRecord[],
          total: 0,
          error: data.error,
        };
      }
      const records = normalizeRecords(
        Array.isArray(data.records) ? data.records : []
      );
      return {
        ok: true,
        records,
        total: Number(data.total) || records.length,
      };
    })
  );

  const ok = batches.some((b) => b.ok);
  const combined = batches.flatMap((b) => b.records);
  const total = batches.reduce((acc, b) => Math.max(acc, b.total), 0);
  if (!ok) {
    return {
      ok: false,
      records: [],
      total: 0,
      error: batches[0]?.error || "Upstream error",
    };
  }
  return {
    ok: true,
    records: combined,
    total: total || combined.length,
  };
}

function buildFallbackPayload(
  filters: { state: string; district: string; commodity: string; market: string },
  reason?: string
): MandiPricesResponse {
  const { records, trend7d, fallbackLevel, region } =
    getCuratedMandiFallback(filters);
  const regionLabel =
    region === "All India" ? "All-India" : `${region} India`;
  const defaultNotice =
    fallbackLevel === "regional"
      ? `Showing indicative ${regionLabel} mandi prices — no live AGMARKNET reporting for ${
          filters.state || "this location"
        } right now.`
      : "Showing cached indicative mandi prices — AGMARKNET is temporarily unreachable.";

  return {
    records,
    trend7d,
    total: records.length,
    source: "fallback",
    fallbackLevel,
    region,
    notice: reason || defaultNotice,
    filters,
    updatedAt: new Date().toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawState = searchParams.get("state")?.trim() || "";
  const canonicalState = normalizeIndianStateName(rawState);
  const districtParam = searchParams.get("district")?.trim() || "";
  const commodityParam = searchParams.get("commodity")?.trim() || "";
  const marketParam = searchParams.get("market")?.trim() || "";
  const forceRefresh = searchParams.get("refresh") === "1";

  const filters = {
    state: canonicalState,
    district: districtParam,
    commodity: commodityParam,
    market: marketParam,
  };
  const cacheKey = `${canonicalState.toLowerCase()}|${districtParam.toLowerCase()}|${commodityParam.toLowerCase()}|${marketParam.toLowerCase()}`;

  if (!forceRefresh) {
    const cached = serverCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      });
    }
  }

  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      buildFallbackPayload(
        filters,
        "Showing indicative regional mandi prices — DATA_GOV_API_KEY is not configured."
      )
    );
  }

  const stateCandidates = canonicalState
    ? getAgmarknetStateQueryCandidates(canonicalState)
    : [""];

  try {
    let records: MandiPriceRecord[] = [];
    let total = 0;
    let fallbackLevel: MandiPricesResponse["fallbackLevel"] = districtParam
      ? "district"
      : "state";
    let notice: string | undefined;
    let hadApiSuccess = false;

    // Level 1: District / City Match (only if district is provided)
    if (districtParam) {
      for (const stateCandidate of stateCandidates) {
        const result = await queryAgmarknet(apiKey, {
          ...filters,
          state: stateCandidate,
        });
        if (result.ok) hadApiSuccess = true;
        if (result.records.length > 0) {
          records = result.records;
          total = result.total;
          fallbackLevel = "district";
          break;
        }
      }
    }

    // Level 2: State-Level Fallback (if district returned 0 rows, or no district was passed)
    if (records.length === 0) {
      for (const stateCandidate of stateCandidates) {
        const result = await queryAgmarknet(apiKey, {
          ...filters,
          state: stateCandidate,
          district: "",
        });
        if (result.ok) hadApiSuccess = true;
        if (result.records.length > 0) {
          records = result.records;
          total = result.total;
          if (districtParam && canonicalState) {
            fallbackLevel = "state";
            notice = `No live mandi data for ${districtParam} today — showing live prices across ${canonicalState}.`;
          } else {
            fallbackLevel = canonicalState ? "state" : "national";
          }
          break;
        }
      }
    }

    // Level 3: Regional / All-India Curated Fallback if AGMARKNET has 0 live records today or failed
    if (records.length === 0) {
      const reason = !hadApiSuccess
        ? "Showing indicative regional mandi prices — AGMARKNET is temporarily unreachable."
        : canonicalState
          ? `No live AGMARKNET arrivals reported for ${canonicalState} today — showing indicative regional prices.`
          : "No live AGMARKNET records matched today — showing indicative All-India mandi prices.";

      const fallbackPayload = buildFallbackPayload(filters, reason);
      serverCache.set(cacheKey, {
        payload: fallbackPayload,
        expiresAt: Date.now() + SERVER_CACHE_TTL_MS,
      });
      return NextResponse.json(fallbackPayload);
    }

    const payload: MandiPricesResponse = {
      records,
      trend7d: buildTrend7d(records),
      total,
      source: "live",
      fallbackLevel,
      notice,
      filters,
      updatedAt: new Date().toISOString(),
    };

    serverCache.set(cacheKey, {
      payload,
      expiresAt: Date.now() + SERVER_CACHE_TTL_MS,
    });

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.warn("[AGMARKNET] Unreachable, serving curated fallback dataset:", {
      message: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json(buildFallbackPayload(filters));
  }
}

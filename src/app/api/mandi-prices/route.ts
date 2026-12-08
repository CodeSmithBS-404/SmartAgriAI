import { NextRequest, NextResponse } from "next/server";
import { getCuratedMandiFallback } from "@/lib/mandi-fallback";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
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

function buildFallbackPayload(
  filters: { state: string; commodity: string; market: string },
  reason?: string
): MandiPricesResponse {
  const { records, trend7d } = getCuratedMandiFallback(filters);
  return {
    records,
    trend7d,
    total: records.length,
    source: "fallback",
    notice:
      reason ||
      "Showing cached indicative mandi prices — AGMARKNET is temporarily unreachable",
    filters,
    updatedAt: new Date().toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAuthenticatedUser();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const stateParam = searchParams.get("state")?.trim() || "";
  const commodityParam = searchParams.get("commodity")?.trim() || "";
  const marketParam = searchParams.get("market")?.trim() || "";
  const forceRefresh = searchParams.get("refresh") === "1";

  const filters = {
    state: stateParam,
    commodity: commodityParam,
    market: marketParam,
  };
  const cacheKey = `${stateParam.toLowerCase()}|${commodityParam.toLowerCase()}|${marketParam.toLowerCase()}`;

  // 15-minute server-side in-memory cache
  if (!forceRefresh) {
    const cached = serverCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.payload);
    }
  }

  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      buildFallbackPayload(
        filters,
        "Showing cached indicative mandi prices — DATA_GOV_API_KEY is not configured"
      )
    );
  }

  const url = new URL(
    `https://api.data.gov.in/resource/${AGMARKNET_RESOURCE_ID}`
  );
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "60");

  if (stateParam) {
    url.searchParams.set("filters[state]", toTitleCase(stateParam));
  }
  if (commodityParam) {
    url.searchParams.set("filters[commodity]", toTitleCase(commodityParam));
  }
  if (marketParam) {
    url.searchParams.set("filters[market]", toTitleCase(marketParam));
  }

  try {
    const res = await fetchWithRetry(url.toString());
    if (!res.ok) {
      console.warn(`[AGMARKNET] Non-OK response (${res.status}), serving fallback.`);
      return NextResponse.json(buildFallbackPayload(filters));
    }

    const data = (await res.json()) as DataGovResponse;
    if (data.error) {
      console.warn("[AGMARKNET] API returned error payload, serving fallback:", data.error);
      return NextResponse.json(buildFallbackPayload(filters));
    }

    const rawRecords = Array.isArray(data.records) ? data.records : [];
    const records: MandiPriceRecord[] = rawRecords
      .map((r, idx) => {
        const minPrice = Number(r.min_price) || 0;
        const maxPrice = Number(r.max_price) || 0;
        const modalPrice = Number(r.modal_price) || 0;
        const market = (r.market || "Unknown Market").trim();
        const commodity = (r.commodity || "Unknown Commodity").trim();
        const arrivalDate = (r.arrival_date || "").trim();

        return {
          id: `${commodity}-${market}-${arrivalDate}-${idx}`,
          state: (r.state || "").trim(),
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

    const payload: MandiPricesResponse = {
      records,
      trend7d: buildTrend7d(records),
      total: Number(data.total) || records.length,
      source: "live",
      filters,
      updatedAt: new Date().toISOString(),
    };

    serverCache.set(cacheKey, {
      payload,
      expiresAt: Date.now() + SERVER_CACHE_TTL_MS,
    });

    return NextResponse.json(payload);
  } catch (err) {
    console.warn("[AGMARKNET] Unreachable, serving curated fallback dataset:", {
      message: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json(buildFallbackPayload(filters));
  }
}

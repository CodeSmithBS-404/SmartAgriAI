import { NextRequest, NextResponse } from "next/server";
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

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAuthenticatedUser();
  if (errorResponse) return errorResponse;

  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "DATA_GOV_API_KEY is missing. Add your data.gov.in API key to .env.local to load live AGMARKNET mandi prices.",
      },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const stateParam = searchParams.get("state")?.trim() || "";
  const commodityParam = searchParams.get("commodity")?.trim() || "";
  const marketParam = searchParams.get("market")?.trim() || "";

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
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return NextResponse.json(
        {
          error:
            errText && !errText.startsWith("<")
              ? `AGMARKNET API error (${res.status}): ${errText.slice(0, 140)}`
              : `AGMARKNET API request failed with status ${res.status}.`,
        },
        { status: res.status }
      );
    }

    const data = (await res.json()) as DataGovResponse;
    if (data.error) {
      return NextResponse.json({ error: data.error }, { status: 502 });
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
      filters: {
        state: stateParam,
        commodity: commodityParam,
        market: marketParam,
      },
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to reach AGMARKNET (data.gov.in): ${err.message}`
            : "Failed to fetch live mandi prices.",
      },
      { status: 502 }
    );
  }
}

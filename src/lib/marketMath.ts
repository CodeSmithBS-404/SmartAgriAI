import { resolveCropAliases } from "@/lib/cropPlaceParser";
import {
  getCuratedVarieties,
  getVarietySpec,
  matchesVariety,
  type VarietyGradeTag,
} from "@/lib/cropVarieties";
import type { MandiLookupResponse } from "@/lib/mandi-lookup";
import { lookupMspBenchmark, type MspBenchmarkResult } from "@/lib/mspData";
import type { MandiPriceRecord } from "@/lib/types";

export interface UnifiedMarketInput {
  crop: string;
  matchKeywords: string[];
  variety?: string | null;
  liveRecords: MandiPriceRecord[];
  lookupResult?: MandiLookupResponse | null;
  fallbackBenchmarkQtl: number;
  fallbackYieldQtlPerAcre: number;
  fallbackInputCostPerAcre?: number;
  perishability: "low" | "moderate" | "high";
}

export interface UnifiedMarketMetrics {
  canonicalCrop: string;
  selectedVariety: string | null;
  isLiveData: boolean;
  isVarietyLiveMatch: boolean;
  isVarietyEstimate: boolean;
  bestMarket: MandiPriceRecord | null;
  lowestMarket: MandiPriceRecord | null;
  modalPerQtl: number;
  modalPerKg: number;
  minPerQtl: number;
  maxPerQtl: number;
  spreadPerQtl: number;
  spreadPerKg: number;
  yieldQtlPerAcre: number;
  inputCostPerAcre: number;
  mandiAndLoadingPerQtl: number;
  estExtraProfitPerAcre: number;
  maxTransportPerQtl: number;
  maxTransportPerKg: number;
  breakEvenPerQtl: number;
  breakEvenPerKg: number;
  mspBenchmark: MspBenchmarkResult | null;
  sellNowRecommended: boolean;
}

export interface VarietyMiniSummary {
  variety: string;
  gradeTag: VarietyGradeTag;
  isLive: boolean;
  modalPerQtl: number;
  modalPerKg: number;
}

const DEFAULT_MANDI_AND_LOADING_PER_QTL = 65;

export function computeUnifiedMarketMetrics(
  input: UnifiedMarketInput
): UnifiedMarketMetrics {
  const { canonical: canonicalCrop } = resolveCropAliases(input.crop);
  const selectedVariety =
    input.variety && input.variety.toLowerCase() !== "all"
      ? input.variety.trim()
      : null;

  const varietySpec = selectedVariety
    ? getVarietySpec(canonicalCrop, selectedVariety)
    : null;

  const yieldQtlPerAcre =
    varietySpec?.typicalYieldQtlPerAcre ?? input.fallbackYieldQtlPerAcre;
  const inputCostPerAcre =
    varietySpec?.inputCostPerAcre ??
    input.fallbackInputCostPerAcre ??
    Math.round(
      (varietySpec?.benchmarkModalQtl ?? input.fallbackBenchmarkQtl) *
        yieldQtlPerAcre *
        0.48
    );

  // Build candidate pool from active lookup first (if matching crop), else global mandiRecords
  const lookupMatchesCrop =
    input.lookupResult?.parsed.crop.toLowerCase() ===
    canonicalCrop.toLowerCase();

  const lookupPool: MandiPriceRecord[] = [];
  if (lookupMatchesCrop && input.lookupResult) {
    if (input.lookupResult.primaryRecord) {
      lookupPool.push(input.lookupResult.primaryRecord);
    }
    for (const o of input.lookupResult.otherLocations ?? []) {
      lookupPool.push(o);
    }
    for (const n of input.lookupResult.nearbyMarkets ?? []) {
      lookupPool.push(n);
    }
  }

  const globalCropPool = input.liveRecords.filter((rec) => {
    const comm = rec.commodity.toLowerCase();
    return (
      comm.includes(canonicalCrop.toLowerCase()) ||
      input.matchKeywords.some((kw) => comm.includes(kw.toLowerCase()))
    );
  });

  // Deduplicate combined live crop pool
  const mergedLiveMap = new Map<string, MandiPriceRecord>();
  for (const r of [...lookupPool, ...globalCropPool]) {
    const k = `${r.market.toLowerCase()}|${r.district.toLowerCase()}|${r.variety.toLowerCase()}`;
    if (!mergedLiveMap.has(k)) mergedLiveMap.set(k, r);
  }
  const cropLivePool = Array.from(mergedLiveMap.values());

  const varietyMatchedPool = selectedVariety
    ? cropLivePool.filter((r) =>
        matchesVariety(r.variety, selectedVariety, canonicalCrop)
      )
    : cropLivePool;

  const isLiveData = cropLivePool.length > 0;
  const isVarietyLiveMatch =
    selectedVariety !== null && varietyMatchedPool.length > 0;

  let bestMarket: MandiPriceRecord | null = null;
  let lowestMarket: MandiPriceRecord | null = null;
  let modalPerQtl: number;
  let minPerQtl: number;
  let maxPerQtl: number;
  let spreadPerQtl: number;
  let isVarietyEstimate = false;

  if (
    varietyMatchedPool.length > 0 &&
    (!selectedVariety || isVarietyLiveMatch)
  ) {
    bestMarket = varietyMatchedPool[0];
    lowestMarket = varietyMatchedPool[0];
    for (const rec of varietyMatchedPool) {
      if (rec.modalPrice > bestMarket.modalPrice) bestMarket = rec;
      if (rec.modalPrice < lowestMarket.modalPrice) lowestMarket = rec;
    }
    modalPerQtl = bestMarket.modalPrice;
    minPerQtl = lowestMarket.minPrice || bestMarket.minPrice;
    maxPerQtl = bestMarket.maxPrice;
    spreadPerQtl = Math.max(
      Math.round(bestMarket.modalPrice - lowestMarket.modalPrice),
      Math.round(bestMarket.maxPrice - bestMarket.minPrice),
      0
    );
  } else {
    // Distinct variety benchmark when no live arrival exists today for this exact variety
    isVarietyEstimate = Boolean(selectedVariety);
    modalPerQtl =
      varietySpec?.benchmarkModalQtl ??
      (cropLivePool[0]?.modalPrice || input.fallbackBenchmarkQtl);
    minPerQtl = Math.round(modalPerQtl * 0.93);
    maxPerQtl = Math.round(modalPerQtl * 1.09);
    spreadPerQtl = Math.max(0, Math.round(modalPerQtl * 0.085));
  }

  const modalPerKg = Number((modalPerQtl / 100).toFixed(2));
  const spreadPerKg = Number((spreadPerQtl / 100).toFixed(2));

  // Mathematically locked dependent metrics
  const estExtraProfitPerAcre = Math.round(spreadPerQtl * yieldQtlPerAcre);
  const maxTransportPerQtl = Math.round(spreadPerQtl * 0.7);
  const maxTransportPerKg = Number((maxTransportPerQtl / 100).toFixed(2));

  const mandiAndLoadingPerAcre = Math.round(
    yieldQtlPerAcre * DEFAULT_MANDI_AND_LOADING_PER_QTL
  );
  const breakEvenPerQtl = Math.max(
    1,
    Math.round(
      (inputCostPerAcre + mandiAndLoadingPerAcre) / Math.max(1, yieldQtlPerAcre)
    )
  );
  const breakEvenPerKg = Number((breakEvenPerQtl / 100).toFixed(2));

  const mspBenchmark = lookupMspBenchmark(canonicalCrop, {
    variety: selectedVariety,
    marketModalPerQtl: modalPerQtl,
  });

  const effectivePerishability = (
    varietySpec?.perishabilityOverride?.toLowerCase() ?? input.perishability
  ) as "low" | "moderate" | "high";

  const sellNowRecommended =
    effectivePerishability === "high" ||
    spreadPerQtl >= 180 ||
    (mspBenchmark ? modalPerQtl >= mspBenchmark.mspPerQtl * 1.06 : false);

  return {
    canonicalCrop,
    selectedVariety,
    isLiveData: Boolean(bestMarket) && isLiveData,
    isVarietyLiveMatch,
    isVarietyEstimate,
    bestMarket,
    lowestMarket,
    modalPerQtl,
    modalPerKg,
    minPerQtl,
    maxPerQtl,
    spreadPerQtl,
    spreadPerKg,
    yieldQtlPerAcre,
    inputCostPerAcre,
    mandiAndLoadingPerQtl: DEFAULT_MANDI_AND_LOADING_PER_QTL,
    estExtraProfitPerAcre,
    maxTransportPerQtl,
    maxTransportPerKg,
    breakEvenPerQtl,
    breakEvenPerKg,
    mspBenchmark,
    sellNowRecommended,
  };
}

/**
 * Computes per-variety live flags & mini rate previews for the Suggestions Variety Bar.
 */
export function computeVarietyMiniRates(opts: {
  crop: string;
  varieties: string[];
  matchKeywords: string[];
  liveRecords: MandiPriceRecord[];
  lookupResult?: MandiLookupResponse | null;
  fallbackBenchmarkQtl: number;
}): Record<string, VarietyMiniSummary> {
  const { canonical: canonicalCrop } = resolveCropAliases(opts.crop);
  const lookupMatchesCrop =
    opts.lookupResult?.parsed.crop.toLowerCase() ===
    canonicalCrop.toLowerCase();

  const pool: MandiPriceRecord[] = [];
  if (lookupMatchesCrop && opts.lookupResult) {
    if (opts.lookupResult.primaryRecord) {
      pool.push(opts.lookupResult.primaryRecord);
    }
    pool.push(...(opts.lookupResult.otherLocations ?? []));
    pool.push(...(opts.lookupResult.nearbyMarkets ?? []));
  }
  for (const r of opts.liveRecords) {
    const comm = r.commodity.toLowerCase();
    if (
      comm.includes(canonicalCrop.toLowerCase()) ||
      opts.matchKeywords.some((kw) => comm.includes(kw.toLowerCase()))
    ) {
      pool.push(r);
    }
  }

  const result: Record<string, VarietyMiniSummary> = {};
  const curatedFallbackList = getCuratedVarieties(canonicalCrop);
  const listToEval =
    opts.varieties.length > 0 ? opts.varieties : curatedFallbackList;

  for (const varName of listToEval) {
    const spec = getVarietySpec(canonicalCrop, varName);
    const matchingRows = pool.filter((r) =>
      matchesVariety(r.variety, varName, canonicalCrop)
    );
    const isLive = matchingRows.length > 0;
    const modalPerQtl = isLive
      ? Math.max(...matchingRows.map((m) => m.modalPrice))
      : spec?.benchmarkModalQtl ?? opts.fallbackBenchmarkQtl;

    result[varName.toLowerCase()] = {
      variety: varName,
      gradeTag: spec?.gradeTag ?? "Common",
      isLive,
      modalPerQtl,
      modalPerKg: Number((modalPerQtl / 100).toFixed(2)),
    };
  }

  return result;
}

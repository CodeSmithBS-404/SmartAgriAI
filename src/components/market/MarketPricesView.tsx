"use client";

import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BookOpenText,
  Calculator,
  Filter,
  Info,
  MapPin,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  RotateCcw,
  Scale,
  Sparkles,
  TrendingUp,
  Truck,
  Warehouse,
  X,
} from "lucide-react";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { BackButton } from "@/components/common/BackButton";
import { WheatStalkFlourish } from "@/components/common/BotanicalAccents";
import { SmartCheckbox } from "@/components/common/SmartCheckbox";
import { SmartAutocompleteInput } from "@/components/SmartAutocompleteInput";
import { useApp } from "@/context/AppContext";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import {
  rankMandiRecords,
  type MandiSortMode,
} from "@/lib/dsa/geoRanking";
import { cachedGeocodeSearch } from "@/lib/geocodeClient";
import {
  ALL_INDIA_STATES_AND_UTS,
  normalizeIndianStateName,
} from "@/lib/india-states";
import { lookupMspBenchmark } from "@/lib/mspData";
import {
  getCropSuggestions,
  getLocationSuggestions,
  resolveIndianStateFromCity,
  type SearchSuggestionItem,
} from "@/lib/searchCatalog";
import type { MandiPriceRecord } from "@/lib/types";

export function MarketPricesView() {
  const {
    t,
    language,
    location,
    farmProfile,
    mandiData,
    mandiLoading,
    mandiError,
    mandiFilters,
    fetchMandiPrices,
    priceUnit,
    setPriceUnit,
    marketPrefill,
    setMarketPrefill,
    addKhataEntry,
    showToast,
    setActiveTab,
  } = useApp();

  const isIndiaLocation = (location.country || "IN").toUpperCase() === "IN";
  const nonIndiaBannerKey = `${location.city}|${location.country || ""}`;
  const [dismissedBannerKey, setDismissedBannerKey] = useState<string | null>(
    null
  );
  const showNonIndiaBanner =
    !isIndiaLocation && dismissedBannerKey !== nonIndiaBannerKey;

  const mandiSyncKey = `${mandiFilters.state}|${mandiFilters.district || ""}|${mandiFilters.commodity}|${mandiFilters.market}`;
  const [filterOverride, setFilterOverride] = useState<{
    syncKey: string;
    state: string;
    district: string;
    commodity: string;
    market: string;
  } | null>(null);

  const activeOverride =
    filterOverride && filterOverride.syncKey === mandiSyncKey
      ? filterOverride
      : null;

  const stateFilter = normalizeIndianStateName(
    activeOverride ? activeOverride.state : mandiFilters.state
  );
  const districtFilter = activeOverride
    ? activeOverride.district
    : mandiFilters.district || "";
  const commodityFilter = activeOverride
    ? activeOverride.commodity
    : mandiFilters.commodity;
  const marketFilter = activeOverride ? activeOverride.market : mandiFilters.market;

  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [customCropName, setCustomCropName] = useState<string | null>(null);
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [yieldPerAcre, setYieldPerAcre] = useState<number>(18);
  const [acreage, setAcreage] = useState<number>(farmProfile.acreage || 2);
  const [inputCostPerAcre, setInputCostPerAcre] = useState<number>(16000);
  const [transportCost, setTransportCost] = useState<number>(1200);
  const [autoSyncedState, setAutoSyncedState] = useState<string | null>(null);
  const autoSyncTimerRef = useRef<number | null>(null);
  const [showNetRealization, setShowNetRealization] = useState<boolean>(false);
  const [transportPerQtl, setTransportPerQtl] = useState<number>(80);
  const [mandiFeePct, setMandiFeePct] = useState<number>(2);
  const [sortMode, setSortMode] = useState<MandiSortMode>("best");
  const deferredSortMode = useDeferredValue(sortMode);
  const [showAllRows, setShowAllRows] = useState(false);

  useEffect(() => {
    return () => {
      if (autoSyncTimerRef.current) {
        window.clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, []);

  const showAutoSyncedBadge = useCallback((resolvedState: string) => {
    setAutoSyncedState(resolvedState);
    if (autoSyncTimerRef.current) {
      window.clearTimeout(autoSyncTimerRef.current);
    }
    autoSyncTimerRef.current = window.setTimeout(() => {
      setAutoSyncedState(null);
    }, 3000);
  }, []);

  const queryRemoteLocations = useCallback(
    async (query: string): Promise<SearchSuggestionItem[]> => {
      const results = await cachedGeocodeSearch(query);
      return results
        .filter((g) => !g.country || g.country.toUpperCase() === "IN")
        .slice(0, 6)
        .map((g) => {
          const normState = normalizeIndianStateName(g.state || "");
          return {
            id: `geo-${g.name}-${normState}-${g.lat}`,
            value: g.name,
            label: g.name,
            subtitle: [g.district, normState].filter(Boolean).join(", "),
            state: normState || undefined,
            kind: "location" as const,
          };
        });
    },
    []
  );

  const calcNetQtl = useCallback(
    (modalQtl: number) => {
      const safeTransport = Math.max(0, Number(transportPerQtl) || 0);
      const safeFee = Math.max(0, Math.min(25, Number(mandiFeePct) || 0));
      return Math.max(0, modalQtl - safeTransport - (modalQtl * safeFee) / 100);
    },
    [mandiFeePct, transportPerQtl]
  );

  const voice = useVoiceInput(language, (text, isFinal) => {
    setFilterOverride({
      syncKey: mandiSyncKey,
      state: stateFilter,
      district: districtFilter,
      commodity: text,
      market: marketFilter,
    });
    if (isFinal) {
      void fetchMandiPrices(
        {
          state: stateFilter,
          district: districtFilter,
          commodity: text,
          market: marketFilter,
        },
        true,
        true
      );
    }
  });

  useEffect(() => {
    if (!marketPrefill) return;
    const pre = marketPrefill;
    const timer = window.setTimeout(() => {
      if (pre.crop) {
        setCustomCropName(
          pre.variety ? `${pre.crop} (${pre.variety})` : pre.crop
        );
      }
      if (typeof pre.modalPriceQtl === "number" && pre.modalPriceQtl > 0) {
        setCustomPrice(pre.modalPriceQtl);
      }
      if (typeof pre.yieldPerAcre === "number" && pre.yieldPerAcre > 0) {
        setYieldPerAcre(pre.yieldPerAcre);
      }
      if (typeof pre.inputCostPerAcre === "number" && pre.inputCostPerAcre > 0) {
        setInputCostPerAcre(pre.inputCostPerAcre);
      }
      if (typeof pre.transportCost === "number" && pre.transportCost >= 0) {
        setTransportCost(pre.transportCost);
      }
      if (typeof pre.fertilizerCost === "number" && pre.fertilizerCost > 0) {
        const acresSafe = Math.max(1, acreage);
        setInputCostPerAcre(Math.round(pre.fertilizerCost / acresSafe));
      }
      if (pre.state || pre.market || pre.crop) {
        setFilterOverride({
          syncKey: mandiSyncKey,
          state: pre.state ?? stateFilter,
          district: pre.district ?? districtFilter,
          commodity: pre.crop ?? commodityFilter,
          market: pre.market ?? marketFilter,
        });
      }
      setMarketPrefill(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    acreage,
    commodityFilter,
    districtFilter,
    mandiSyncKey,
    marketFilter,
    marketPrefill,
    setMarketPrefill,
    stateFilter,
  ]);

  const records = useMemo(() => mandiData?.records ?? [], [mandiData]);
  const trend7d = useMemo(() => mandiData?.trend7d ?? [], [mandiData]);

  const rankedRecords = useMemo(
    () =>
      rankMandiRecords(records, {
        userLat: location.lat,
        userLon: location.lon,
        sortMode: deferredSortMode,
        getNetQtl: (rec) => calcNetQtl(rec.modalPrice),
      }),
    [records, location.lat, location.lon, deferredSortMode, calcNetQtl]
  );

  const visibleRankedRecords = useMemo(
    () => (showAllRows ? rankedRecords : rankedRecords.slice(0, 24)),
    [rankedRecords, showAllRows]
  );

  const formatPriceValue = (qtlPrice: number) =>
    priceUnit === "kg"
      ? (qtlPrice / 100).toFixed(2)
      : Math.round(qtlPrice).toLocaleString("en-IN");

  const selectedRecord: MandiPriceRecord | null = useMemo(() => {
    if (rankedRecords.length === 0) return null;
    if (selectedRecordId) {
      const found = rankedRecords.find((r) => r.record.id === selectedRecordId);
      if (found) return found.record;
    }
    return rankedRecords[0].record;
  }, [rankedRecords, selectedRecordId]);

  const convertedTrend7d = useMemo(
    () =>
      trend7d.map((pt) => ({
        ...pt,
        modalPrice:
          priceUnit === "kg"
            ? Number((pt.modalPrice / 100).toFixed(2))
            : pt.modalPrice,
        maxPrice:
          priceUnit === "kg"
            ? Number((pt.maxPrice / 100).toFixed(2))
            : pt.maxPrice,
      })),
    [trend7d, priceUnit],
  );

  const chartSeries = useMemo(() => {
    if (records.length === 0) return [];
    const targetCommodity = selectedRecord?.commodity;
    const sameCommodity = targetCommodity
      ? records.filter(
          (r) => r.commodity.toLowerCase() === targetCommodity.toLowerCase()
        )
      : [];
    const source = sameCommodity.length >= 2 ? sameCommodity : records;
    const toUnit = (val: number) =>
      priceUnit === "kg" ? Number((val / 100).toFixed(2)) : val;
    return source.slice(0, 8).map((r) => ({
      label:
        sameCommodity.length >= 2
          ? `${r.market.slice(0, 12)}${r.arrivalDate ? ` (${r.arrivalDate.slice(0, 5)})` : ""}`
          : `${r.commodity.slice(0, 12)} (${r.market.slice(0, 8)})`,
      Min: toUnit(r.minPrice),
      Modal: toUnit(r.modalPrice),
      Max: toUnit(r.maxPrice),
    }));
  }, [records, selectedRecord, priceUnit]);

  const calcCropName =
    customCropName ?? selectedRecord?.commodity ?? farmProfile.primaryCrop ?? "Wheat";
  const calcPricePerQuintal =
    customPrice ?? selectedRecord?.modalPrice ?? 0;

  const mspBenchmark = useMemo(
    () =>
      lookupMspBenchmark(calcCropName, {
        variety: selectedRecord?.variety,
        marketModalPerQtl: calcPricePerQuintal,
      }),
    [calcCropName, calcPricePerQuintal, selectedRecord?.variety]
  );

  const estYieldQuintals = Math.max(0, acreage) * Math.max(0, yieldPerAcre);
  const grossRevenue = Math.round(
    estYieldQuintals * Math.max(0, calcPricePerQuintal)
  );
  const totalInputCost = Math.round(
    Math.max(0, acreage) * Math.max(0, inputCostPerAcre)
  );
  const safeTransportCost = Math.max(0, Math.round(transportCost));
  const netProfit = grossRevenue - totalInputCost - safeTransportCost;
  const marginPercent =
    grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;

  // Smart Selling & Profit Suggestions calculations
  const bestArbitrageMandi = useMemo(() => {
    if (records.length === 0) return null;
    const target = calcCropName.toLowerCase().trim();
    const matching = records.filter(
      (r) =>
        r.commodity.toLowerCase().includes(target) ||
        target.includes(r.commodity.toLowerCase()),
    );
    const pool = matching.length > 0 ? matching : records;
    let best = pool[0];
    for (const r of pool) {
      if (r.modalPrice > best.modalPrice) best = r;
    }
    return best;
  }, [records, calcCropName]);

  const extraArbitrageGain =
    bestArbitrageMandi && bestArbitrageMandi.modalPrice > calcPricePerQuintal
      ? Math.round(
          (bestArbitrageMandi.modalPrice - calcPricePerQuintal) * estYieldQuintals,
        )
      : 0;

  const breakEvenQtl =
    estYieldQuintals > 0
      ? (totalInputCost + safeTransportCost) / estYieldQuintals
      : 0;

  const isStorableCrop = useMemo(() => {
    const lower = calcCropName.toLowerCase();
    return [
      "potato",
      "onion",
      "wheat",
      "rice",
      "paddy",
      "mustard",
      "apple",
      "cauliflower",
      "maize",
    ].some((kw) => lower.includes(kw));
  }, [calcCropName]);

  const spreadPositionRatio = useMemo(() => {
    if (!selectedRecord) return 0.5;
    const span = selectedRecord.maxPrice - selectedRecord.minPrice;
    if (span <= 0) return 0.5;
    return (selectedRecord.modalPrice - selectedRecord.minPrice) / span;
  }, [selectedRecord]);

  const suggestColdStorageHold = isStorableCrop && spreadPositionRatio <= 0.35;

  const handleStateChange = (nextState: string) => {
    setAutoSyncedState(null);
    const normalizedState = normalizeIndianStateName(nextState);
    const nextDistrict =
      normalizedState &&
      isIndiaLocation &&
      normalizedState === normalizeIndianStateName(location.state)
        ? location.district || location.city
        : "";
    setFilterOverride({
      syncKey: mandiSyncKey,
      state: normalizedState,
      district: nextDistrict,
      commodity: commodityFilter,
      market: marketFilter,
    });
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      {
        state: normalizedState,
        district: nextDistrict,
        commodity: commodityFilter,
        market: marketFilter,
      },
      true,
      true
    );
  };

  const updateDraftField = (
    field: "district" | "commodity" | "market",
    val: string
  ) => {
    setFilterOverride({
      syncKey: mandiSyncKey,
      state: stateFilter,
      district: field === "district" ? val : districtFilter,
      commodity: field === "commodity" ? val : commodityFilter,
      market: field === "market" ? val : marketFilter,
    });
  };

  const handleSelectLocationSuggestion = (
    field: "district" | "market",
    item: SearchSuggestionItem
  ) => {
    const resolvedState = normalizeIndianStateName(
      item.state || resolveIndianStateFromCity(item.value) || stateFilter
    );
    const nextDistrict = field === "district" ? item.value : districtFilter;
    const nextMarket = field === "market" ? item.value : marketFilter;

    if (resolvedState && resolvedState !== stateFilter) {
      showAutoSyncedBadge(resolvedState);
    }

    setFilterOverride({
      syncKey: mandiSyncKey,
      state: resolvedState,
      district: nextDistrict,
      commodity: commodityFilter,
      market: nextMarket,
    });
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      {
        state: resolvedState,
        district: nextDistrict,
        commodity: commodityFilter,
        market: nextMarket,
      },
      true,
      true
    );
  };

  const handleSelectCommoditySuggestion = (item: SearchSuggestionItem) => {
    setFilterOverride({
      syncKey: mandiSyncKey,
      state: stateFilter,
      district: districtFilter,
      commodity: item.value,
      market: marketFilter,
    });
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      {
        state: stateFilter,
        district: districtFilter,
        commodity: item.value,
        market: marketFilter,
      },
      true,
      true
    );
  };

  const handleApplyFilters = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);

    let effectiveState = stateFilter;
    const placeQuery = marketFilter.trim() || districtFilter.trim();
    if (placeQuery) {
      const catalogState = resolveIndianStateFromCity(placeQuery);
      if (catalogState) {
        if (catalogState !== effectiveState) {
          effectiveState = catalogState;
          showAutoSyncedBadge(catalogState);
        }
      } else if (!effectiveState) {
        try {
          const remote = await queryRemoteLocations(placeQuery);
          const matched = remote.find((r) => Boolean(r.state));
          if (matched?.state) {
            effectiveState = matched.state;
            showAutoSyncedBadge(matched.state);
          }
        } catch {
          // Proceed cleanly with current filters
        }
      }
    }

    if (effectiveState !== stateFilter) {
      setFilterOverride({
        syncKey: mandiSyncKey,
        state: effectiveState,
        district: districtFilter,
        commodity: commodityFilter,
        market: marketFilter,
      });
    }

    void fetchMandiPrices(
      {
        state: effectiveState,
        district: districtFilter,
        commodity: commodityFilter,
        market: marketFilter,
      },
      true,
      true
    );
  };

  const handleClearFilters = () => {
    setFilterOverride({
      syncKey: mandiSyncKey,
      state: "",
      district: "",
      commodity: "",
      market: "",
    });
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      { state: "", district: "", commodity: "", market: "" },
      true,
      true
    );
  };

  const handleSelectRow = (rec: MandiPriceRecord) => {
    setSelectedRecordId(rec.id);
    setCustomCropName(rec.commodity);
    setCustomPrice(rec.modalPrice);
  };

  return (
    <div className="space-y-6">
      <BackButton />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#064E3B] dark:text-emerald-300">
            {t.market.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.market.liveSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sliding Glass Segmented Toggle: ₹ / Quintal | ₹ / Kg */}
          <div
            role="group"
            aria-label="Mandi price unit"
            className="glass-pill relative inline-flex items-center p-1"
          >
            {(
              [
                { id: "qtl", label: t.market.unitQuintal },
                { id: "kg", label: t.market.unitKg },
              ] as const
            ).map(({ id, label }) => {
              const active = priceUnit === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPriceUnit(id)}
                  className={`relative rounded-full px-3.5 py-1 text-xs font-extrabold transition-colors duration-200 ${
                    active
                      ? "text-white"
                      : "text-slate-600 hover:text-[#064E3B] dark:text-slate-300 dark:hover:text-emerald-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mandi-unit-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#064E3B] to-[#10B981] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-[#064E3B] dark:text-emerald-300">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            {isIndiaLocation
              ? [location.city, location.state].filter(Boolean).join(", ")
              : t("market.allIndiaLocation", {
                  location: [location.city, location.country]
                    .filter(Boolean)
                    .join(", "),
                })}
          </span>

          {mandiData?.source === "live" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-500/30 dark:text-emerald-300">
              <Radio className="h-3.5 w-3.5 text-[#10B981]" />
              {t.market.liveFeedBadge}
            </span>
          )}
          <button
            type="button"
            disabled={mandiLoading}
            onClick={() =>
              void fetchMandiPrices(
                {
                  state: stateFilter,
                  district: districtFilter,
                  commodity: commodityFilter,
                  market: marketFilter,
                },
                true
              )
            }
            className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#064E3B] disabled:opacity-60 dark:text-emerald-300"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${mandiLoading ? "animate-spin" : ""}`}
            />
            {t.market.refreshPrices}
          </button>
        </div>
      </div>

      {showNonIndiaBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl bg-sky-50 px-4 py-3 text-xs font-semibold text-sky-900 ring-1 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:ring-sky-800/80 sm:text-sm"
        >
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>
              {t("market.nonIndiaBanner", {
                scope: stateFilter || t.market.allIndiaOption,
                location: [location.city, location.country]
                  .filter(Boolean)
                  .join(", "),
              })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedBannerKey(nonIndiaBannerKey)}
            aria-label={t.common.dismiss}
            className="rounded-lg p-1 text-sky-700 opacity-75 transition hover:bg-sky-100 hover:opacity-100 dark:text-sky-300 dark:hover:bg-sky-900/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="min-w-0 space-y-5 xl:col-span-7">
          <form
            onSubmit={handleApplyFilters}
            className="agri-glass-card p-4"
          >
            {autoSyncedState && (
              <div className="mb-2.5 flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-200">
                  <MapPin className="h-3 w-3 text-[#10B981]" />
                  {language === "hi"
                    ? `स्वतः सिंक राज्य: ${autoSyncedState}`
                    : language === "bn"
                      ? `স্বয়ংক্রিয় সিঙ্ক রাজ্য: ${autoSyncedState}`
                      : `Auto-synced: ${autoSyncedState}`}
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-12">
              <select
                value={stateFilter}
                onChange={(e) => handleStateChange(e.target.value)}
                aria-label="Filter by State or Union Territory"
                className="min-w-0 rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-base font-semibold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#17231C] dark:text-slate-100 dark:focus:border-[#10B981] sm:text-xs xl:col-span-3"
              >
                <option value="" className="bg-white text-slate-900 dark:bg-[#17231C] dark:text-slate-100">
                  {t.market.allIndiaOption}
                </option>
                {ALL_INDIA_STATES_AND_UTS.map((stateName) => (
                  <option
                    key={stateName}
                    value={stateName}
                    className="bg-white text-slate-900 dark:bg-[#17231C] dark:text-slate-100"
                  >
                    {stateName}
                  </option>
                ))}
              </select>
              <SmartAutocompleteInput
                value={districtFilter}
                onChange={(val) => updateDraftField("district", val)}
                onSelectSuggestion={(item) =>
                  handleSelectLocationSuggestion("district", item)
                }
                getSuggestions={(q) => getLocationSuggestions(q, 8)}
                onQueryRemote={queryRemoteLocations}
                placeholder={t.market.districtPlaceholder}
                ariaLabel={t.market.districtPlaceholder}
                onEnterKey={() => void handleApplyFilters()}
                className="min-w-0 xl:col-span-2"
                inputClassName="rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:placeholder:text-slate-500 dark:focus:border-[#10B981] sm:text-xs"
              />
              <SmartAutocompleteInput
                value={commodityFilter}
                onChange={(val) => updateDraftField("commodity", val)}
                onSelectSuggestion={handleSelectCommoditySuggestion}
                getSuggestions={(q) => getCropSuggestions(q, 8)}
                placeholder={t.market.commodityPlaceholder}
                ariaLabel={t.market.commodityPlaceholder}
                onEnterKey={() => void handleApplyFilters()}
                className="min-w-0 xl:col-span-3"
                inputClassName="rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] py-2 pl-3 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:placeholder:text-slate-500 dark:focus:border-[#10B981] sm:text-xs"
                rightSlot={
                  voice.supported ? (
                    <button
                      type="button"
                      onClick={voice.toggleListening}
                      aria-label={
                        voice.listening
                          ? t.suggestionsHub.voiceListening
                          : t.suggestionsHub.voiceSearchBtn
                      }
                      title={
                        voice.listening
                          ? t.suggestionsHub.voiceListening
                          : t.suggestionsHub.voiceSearchBtn
                      }
                      className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                        voice.listening
                          ? "animate-pulse bg-emerald-500 text-white ring-2 ring-emerald-400/50"
                          : "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-white/10"
                      }`}
                    >
                      {voice.listening ? (
                        <MicOff className="h-3.5 w-3.5" />
                      ) : (
                        <Mic className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ) : null
                }
              />
              <SmartAutocompleteInput
                value={marketFilter}
                onChange={(val) => updateDraftField("market", val)}
                onSelectSuggestion={(item) =>
                  handleSelectLocationSuggestion("market", item)
                }
                getSuggestions={(q) => getLocationSuggestions(q, 8)}
                onQueryRemote={queryRemoteLocations}
                placeholder={t.market.marketPlaceholder}
                ariaLabel={t.market.marketPlaceholder}
                onEnterKey={() => void handleApplyFilters()}
                className="min-w-0 xl:col-span-2"
                inputClassName="rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:placeholder:text-slate-500 dark:focus:border-[#10B981] sm:text-xs"
              />
              <div className="grid grid-cols-2 gap-2 sm:col-span-2 xl:col-span-2">
                <button
                  type="submit"
                  disabled={mandiLoading}
                  className="inline-flex min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-[#064E3B] px-3 py-2 text-xs font-bold text-white transition-colors duration-200 hover:bg-[#043b2d] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Filter className="h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0 truncate">{t.common.apply}</span>
                </button>
                <button
                  type="button"
                  disabled={mandiLoading}
                  onClick={handleClearFilters}
                  className="inline-flex min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-emerald-900/15 bg-[#ECEFE7] px-3 py-2 text-xs font-bold text-slate-600 transition-colors duration-200 hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-slate-300 dark:hover:bg-[#1B2A24]"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0 truncate">{t.common.clear}</span>
                </button>
              </div>
            </div>

            {/* Net Realization After Transport & Mandi Cost Estimator */}
            <div className="mt-3 rounded-2xl border border-emerald-900/10 bg-slate-50/80 px-3 py-2.5 dark:border-white/[0.1] dark:bg-[#17231C]/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="group inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <SmartCheckbox
                    checked={showNetRealization}
                    onChange={setShowNetRealization}
                  />
                  <Truck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    {language === "hi"
                      ? "परिवहन व मंडी शुल्क के बाद शुद्ध प्राप्ति"
                      : language === "bn"
                        ? "পরিবহন ও মান্ডি ফি বাদে নিট আয়"
                        : "Net Realization After Transport & Mandi Cost"}
                  </span>
                </label>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {language === "hi"
                    ? "अनुमानित व संपादन योग्य"
                    : language === "bn"
                      ? "সম্পাদনযোগ্য আনুমানিক হিসাব"
                      : "Editable estimate"}
                </span>
              </div>

              {showNetRealization && (
                <div className="mt-2.5 grid grid-cols-1 gap-2 border-t border-slate-200/70 pt-2.5 dark:border-white/[0.08] sm:grid-cols-2">
                  <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-white/[0.12] dark:bg-[#101813]">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {language === "hi"
                        ? "परिवहन (₹/क्विं)"
                        : language === "bn"
                          ? "পরিবহন (₹/কুইন্টাল)"
                          : "Transport (₹/qtl)"}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={2000}
                      step={10}
                      value={transportPerQtl}
                      onChange={(e) =>
                        setTransportPerQtl(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-right text-xs font-bold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/15 dark:bg-[#17231C] dark:text-slate-100"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-white/[0.12] dark:bg-[#101813]">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {language === "hi"
                        ? "मंडी / आढ़त शुल्क (%)"
                        : language === "bn"
                          ? "মান্ডি / কমিশন ফি (%)"
                          : "Mandi / Fee (%)"}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.5}
                      value={mandiFeePct}
                      onChange={(e) =>
                        setMandiFeePct(
                          Math.max(0, Math.min(25, Number(e.target.value) || 0))
                        )
                      }
                      className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-right text-xs font-bold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/15 dark:bg-[#17231C] dark:text-slate-100"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Smart Sort Pills (Multi-Criteria Haversine & Net Ranking) */}
            <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  {
                    id: "best",
                    label:
                      language === "hi"
                        ? "सर्वश्रेष्ठ मैच"
                        : language === "bn"
                          ? "সেরা পছন্দ"
                          : "Best For You",
                  },
                  {
                    id: "nearest",
                    label:
                      language === "hi"
                        ? "नज़दीकी पहले"
                        : language === "bn"
                          ? "সবচেয়ে কাছে"
                          : "Nearest First",
                  },
                  {
                    id: "net",
                    label:
                      language === "hi"
                        ? "अधिकतम शुद्ध मूल्य"
                        : language === "bn"
                          ? "সর্বোচ্চ নিট দর"
                          : "Highest Net Price",
                  },
                  {
                    id: "modal",
                    label:
                      language === "hi"
                        ? "अधिकतम मॉडल मूल्य"
                        : language === "bn"
                          ? "সর্বোচ্চ মডেল দর"
                          : "Highest Modal Price",
                  },
                ] as const
              ).map((pill) => {
                const active = sortMode === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setSortMode(pill.id)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                        : "border border-emerald-950/12 bg-white/85 text-slate-700 hover:bg-emerald-50 dark:border-white/12 dark:bg-[#17231C] dark:text-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {mandiData?.source === "live" &&
              mandiData.notice &&
              !mandiLoading && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50/80 px-3.5 py-2.5 text-xs font-semibold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800"
                >
                  <Info className="h-4 w-4 shrink-0 text-[#10B981]" />
                  <span>{mandiData.notice}</span>
                </div>
              )}

            {mandiData?.source === "fallback" && !mandiLoading && (
              <div
                role="status"
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-800"
              >
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>
                    {mandiData.notice || t.market.cachedFallbackNotice}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void fetchMandiPrices(
                      {
                        state: stateFilter,
                        district: districtFilter,
                        commodity: commodityFilter,
                        market: marketFilter,
                      },
                      true
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-950 transition hover:bg-amber-200"
                >
                  <RefreshCw className="h-3 w-3" />
                  {t.market.tryLive}
                </button>
              </div>
            )}

            {mandiError && (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <span>{mandiError}</span>
                </div>
                <button
                  type="button"
                  disabled={mandiLoading}
                  onClick={() =>
                    void fetchMandiPrices(
                      {
                        state: stateFilter,
                        commodity: commodityFilter,
                        market: marketFilter,
                      },
                      true
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d]"
                >
                  <RefreshCw className="h-3 w-3" />
                  {t.common.retry}
                </button>
              </div>
            )}

            {mandiLoading ? (
              <div className="relative mt-4 min-h-[280px] overflow-hidden rounded-2xl">
                <AgriRippleLoader
                  variant="contained"
                  caption={
                    language === "hi"
                      ? "मंडी भाव लोड हो रहे हैं..."
                      : language === "bn"
                        ? "মান্ডির দর লোড হচ্ছে..."
                        : "Fetching live mandi prices..."
                  }
                />
              </div>
            ) : (
              <div className="mt-4">
                {/* Mobile Stacked Market Cards (< md) */}
                <div className="space-y-2.5 md:hidden">
                  {visibleRankedRecords.map(({ record: rec, distanceKm, badge }) => {
                    const active = selectedRecord?.id === rec.id;
                    const netQtl = calcNetQtl(rec.modalPrice);
                    return (
                      <button
                        key={`mob-${rec.id}`}
                        type="button"
                        onClick={() => handleSelectRow(rec)}
                        className={`w-full rounded-2xl border p-3.5 text-left transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_110px] ${
                          active
                            ? "border-emerald-500/50 bg-emerald-50/90 dark:border-emerald-400/40 dark:bg-emerald-950/45"
                            : "border-slate-200/80 bg-white/90 hover:border-emerald-400/50 dark:border-white/[0.12] dark:bg-[#17231C]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
                                {rec.commodity}
                              </p>
                              {badge && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                                    badge === "Best Match"
                                      ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                                      : badge === "Best Net"
                                        ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                        : "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                                  }`}
                                >
                                  {badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {rec.variety}
                              {distanceKm !== null ? ` • ~${distanceKm} km` : ""}
                              {rec.arrivalDate ? ` • ${rec.arrivalDate}` : ""}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-base font-black text-[#064E3B] dark:text-emerald-300">
                              ₹{formatPriceValue(rec.modalPrice)}
                              <span className="ml-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                /{priceUnit === "kg" ? t.market.perKgShort : t.common.quintalShort}
                              </span>
                            </p>
                            {priceUnit === "qtl" && (
                              <p className="text-[10px] font-semibold text-emerald-700/85 dark:text-emerald-400/85">
                                {t("market.approxPerKg", {
                                  price: (rec.modalPrice / 100).toFixed(2),
                                })}
                              </p>
                            )}
                            {showNetRealization && (
                              <p className="mt-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                                {language === "hi"
                                  ? `शुद्ध: ₹${formatPriceValue(netQtl)}`
                                  : language === "bn"
                                    ? `নিট: ₹${formatPriceValue(netQtl)}`
                                    : `Net: ₹${formatPriceValue(netQtl)}`}
                                /{priceUnit === "kg" ? t.market.perKgShort : t.common.quintalShort}
                                {priceUnit === "qtl" ? ` (₹${(netQtl / 100).toFixed(2)}/${t.market.perKgShort})` : ""}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-[11px] dark:border-white/[0.08]">
                          <span className="min-w-0 truncate font-semibold text-slate-600 dark:text-slate-300">
                            {rec.market}
                            {rec.district ? `, ${rec.district}` : ""}
                            {rec.state ? `, ${rec.state}` : ""}
                          </span>
                          <span className="shrink-0 font-bold text-slate-500 dark:text-slate-400">
                            ₹{formatPriceValue(rec.minPrice)}–₹{formatPriceValue(rec.maxPrice)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {!mandiError && records.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300/80 py-6 text-center text-xs text-slate-500 dark:border-white/[0.12] dark:text-slate-400">
                      {t.market.noRecordsPrefix}{" "}
                      <strong>{t.common.clear}</strong>{" "}
                      {t.market.noRecordsSuffix}
                    </div>
                  )}
                  {!showAllRows && rankedRecords.length > visibleRankedRecords.length && (
                    <button
                      type="button"
                      onClick={() => setShowAllRows(true)}
                      className="mt-2 inline-flex min-h-[40px] w-full items-center justify-center rounded-xl border border-emerald-950/12 bg-white/90 px-4 py-2 text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-emerald-300 dark:hover:bg-white/[0.08]"
                    >
                      {language === "hi"
                        ? `और ${rankedRecords.length - visibleRankedRecords.length} मंडी दिखाएं`
                        : language === "bn"
                          ? `আরও ${rankedRecords.length - visibleRankedRecords.length}টি মান্ডি দেখুন`
                          : `Show ${rankedRecords.length - visibleRankedRecords.length} more mandis`}
                    </button>
                  )}
                </div>

                {/* Desktop Table (md+) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2.5 pr-3">{t.market.colCommodity}</th>
                      <th className="py-2.5 pr-3">{t.market.colMandiState}</th>
                      <th className="py-2.5 pr-3 text-right">{t.market.colMinMax}</th>
                      <th className="py-2.5 text-right">{t.market.colModalPrice}</th>
                      {showNetRealization && (
                        <th className="py-2.5 pl-3 text-right">
                          {language === "hi"
                            ? "शुद्ध प्राप्ति"
                            : language === "bn"
                              ? "নিট আয়"
                              : "Net Est."}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {visibleRankedRecords.map(({ record: rec, distanceKm, badge }) => {
                      const active = selectedRecord?.id === rec.id;
                      const netQtl = calcNetQtl(rec.modalPrice);
                      return (
                        <tr
                          key={rec.id}
                          onClick={() => handleSelectRow(rec)}
                          className={`cursor-pointer transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_58px] ${
                            active
                              ? "bg-emerald-50/80 dark:bg-emerald-950/50"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                          }`}
                        >
                          <td className="py-3 pr-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-bold text-slate-900 dark:text-slate-100">
                                {rec.commodity}
                              </p>
                              {badge && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                                    badge === "Best Match"
                                      ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                                      : badge === "Best Net"
                                        ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                        : "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                                  }`}
                                >
                                  {badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {rec.variety}
                              {rec.arrivalDate ? ` • ${rec.arrivalDate}` : ""}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-xs text-slate-600 dark:text-slate-300">
                            {rec.market}
                            <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                              {rec.district ? `${rec.district}, ` : ""}
                              {rec.state}
                              {distanceKm !== null ? ` • ~${distanceKm} km` : ""}
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400">
                            ₹{formatPriceValue(rec.minPrice)} – ₹
                            {formatPriceValue(rec.maxPrice)}
                          </td>
                          <td className="py-3 text-right font-extrabold text-[#064E3B] dark:text-emerald-300">
                            ₹{formatPriceValue(rec.modalPrice)}
                            <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                              {priceUnit === "kg"
                                ? `/ ${t.market.perKgShort}`
                                : `/ ${t.common.quintals}`}
                            </span>
                            {priceUnit === "qtl" && (
                              <span className="block text-[10px] font-semibold text-emerald-700/80 dark:text-emerald-400/80">
                                {t("market.approxPerKg", {
                                  price: (rec.modalPrice / 100).toFixed(2),
                                })}
                              </span>
                            )}
                          </td>
                          {showNetRealization && (
                            <td className="py-3 pl-3 text-right font-extrabold text-amber-700 dark:text-amber-300">
                              ₹{formatPriceValue(netQtl)}
                              <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                {priceUnit === "kg"
                                  ? `/ ${t.market.perKgShort}`
                                  : `/ ${t.common.quintalShort}`}
                              </span>
                              {priceUnit === "qtl" && (
                                <span className="block text-[10px] font-semibold text-amber-700/80 dark:text-amber-300/80">
                                  ₹{(netQtl / 100).toFixed(2)}/{t.market.perKgShort}
                                </span>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                    {!mandiError && records.length === 0 && (
                      <tr>
                        <td
                          colSpan={showNetRealization ? 5 : 4}
                          className="py-6 text-center text-xs text-slate-500"
                        >
                          {t.market.noRecordsPrefix}{" "}
                          <strong>{t.common.clear}</strong>{" "}
                          {t.market.noRecordsSuffix}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                {!showAllRows && rankedRecords.length > visibleRankedRecords.length && (
                  <div className="mt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllRows(true)}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-emerald-950/12 bg-white/90 px-5 py-1.5 text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-emerald-300 dark:hover:bg-white/[0.08]"
                    >
                      {language === "hi"
                        ? `और ${rankedRecords.length - visibleRankedRecords.length} मंडी दिखाएं`
                        : language === "bn"
                          ? `আরও ${rankedRecords.length - visibleRankedRecords.length}টি মান্ডি দেখুন`
                          : `Show ${rankedRecords.length - visibleRankedRecords.length} more mandis`}
                    </button>
                  </div>
                )}
                </div>
              </div>
            )}
            {!mandiLoading && records.length > 0 && (
              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Scale className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                {t.market.wholesaleFloorNote}
              </p>
            )}
          </form>

          {/* 7-Day Trend / Market Comparison Chart */}
          <div className="agri-glass-card content-auto-section p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#064E3B] dark:text-emerald-300">
                  <TrendingUp className="h-4 w-4 text-[#10B981]" />
                  {trend7d.length >= 2
                    ? t.market.trend7dTitle
                    : t.market.trendRangeTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedRecord
                    ? `${t("market.reportingFor", {
                        commodity: selectedRecord.commodity,
                      })} (${priceUnit === "kg" ? t.market.unitKg : t.market.unitQuintal})`
                    : t.market.minModalMaxDesc}
                </p>
              </div>
            </div>

            {mandiLoading ? (
              <div className="shimmer-skeleton h-56 w-full rounded-xl" />
            ) : trend7d.length >= 2 ? (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={convertedTrend7d}
                    margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="modalFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#064E3B" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#064E3B" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#64748B", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) =>
                        priceUnit === "kg"
                          ? `₹${Number(val).toFixed(2)}/${t.market.perKgShort}`
                          : `₹${Number(val).toLocaleString("en-IN")}/${t.market.perQuintalShort}`
                      }
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Area
                      type="monotone"
                      dataKey="modalPrice"
                      name={t.market.modalPriceLegend}
                      stroke="#064E3B"
                      strokeWidth={2.5}
                      fill="url(#modalFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="maxPrice"
                      name={t.market.maxPriceLegend}
                      stroke="#D97706"
                      strokeWidth={1.8}
                      fillOpacity={0}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : chartSeries.length > 0 ? (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartSeries}
                    margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#475569", fontSize: 10, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#64748B", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) =>
                        priceUnit === "kg"
                          ? `₹${Number(val).toFixed(2)}/${t.market.perKgShort}`
                          : `₹${Number(val).toLocaleString("en-IN")}/${t.market.perQuintalShort}`
                      }
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="Min"
                      name={t.market.minLegend}
                      fill="#A7F3D0"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                    />
                    <Bar
                      dataKey="Modal"
                      name={t.market.modalLegend}
                      fill="#064E3B"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                    />
                    <Bar
                      dataKey="Max"
                      name={t.market.maxLegend}
                      fill="#D97706"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-slate-500">
                {t.market.selectRecordsChart}
              </p>
            )}
          </div>
        </div>

        {/* Right: Profit Estimator */}
        <div className="min-w-0 xl:col-span-5">
          <div className="agri-glass-card sticky top-20 overflow-hidden p-5">
            <WheatStalkFlourish className="absolute -bottom-3 -right-3 h-28 w-24 text-amber-600 opacity-10 dark:text-amber-400 dark:opacity-10" />
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
              <Calculator className="h-5 w-5 text-[#D97706]" />
              {t.market.profitEstimatorTitle}
            </h2>
            {selectedRecord && (
              <p className="mt-1 text-xs font-semibold text-[#10B981]">
                {t("market.autoPopulated", {
                  market: selectedRecord.market,
                  price: `${formatPriceValue(selectedRecord.modalPrice)}/${
                    priceUnit === "kg" ? t.market.perKgShort : t.market.perQuintalShort
                  }`,
                })}
              </p>
            )}

            {mspBenchmark && (
              <div
                className={`mt-2.5 inline-flex flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold ring-1 ${
                  mspBenchmark.isAboveOrEqual
                    ? "bg-emerald-500/12 text-emerald-800 ring-emerald-500/25 dark:text-emerald-300"
                    : "bg-amber-500/12 text-amber-800 ring-amber-500/25 dark:text-amber-300"
                }`}
              >
                <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t.suggestionsHub.mspBenchmarkLabel}: ₹
                  {priceUnit === "kg"
                    ? `${mspBenchmark.mspPerKg.toFixed(2)}/kg`
                    : `${mspBenchmark.mspPerQtl.toLocaleString("en-IN")}/qtl`}
                  {mspBenchmark.diffPerQtl !== undefined && (
                    <>
                      {" "}•{" "}
                      {mspBenchmark.diffPerQtl > 0
                        ? `+₹${
                            priceUnit === "kg"
                              ? mspBenchmark.diffPerKg?.toFixed(2)
                              : mspBenchmark.diffPerQtl
                          } ${t.suggestionsHub.aboveMsp}`
                        : mspBenchmark.diffPerQtl < 0
                          ? `₹${
                              priceUnit === "kg"
                                ? Math.abs(mspBenchmark.diffPerKg ?? 0).toFixed(2)
                                : Math.abs(mspBenchmark.diffPerQtl)
                            } ${t.suggestionsHub.belowMsp}`
                          : t.suggestionsHub.atMsp}
                    </>
                  )}
                </span>
              </div>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="profit-crop-name"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t.market.cropNameLabel}
                </label>
                <input
                  id="profit-crop-name"
                  type="text"
                  value={calcCropName}
                  onChange={(e) => setCustomCropName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profit-price"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {priceUnit === "kg"
                      ? t.market.modalPriceKgInputLabel
                      : t.market.modalPriceInputLabel}
                  </label>
                  <input
                    id="profit-price"
                    type="number"
                    min={0}
                    step={priceUnit === "kg" ? 0.5 : 50}
                    value={
                      priceUnit === "kg"
                        ? Number((calcPricePerQuintal / 100).toFixed(2))
                        : calcPricePerQuintal
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setCustomPrice(priceUnit === "kg" ? val * 100 : val);
                    }}
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profit-yield"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {priceUnit === "kg"
                      ? t.market.yieldKgInputLabel
                      : t.market.yieldInputLabel}
                  </label>
                  <input
                    id="profit-yield"
                    type="number"
                    min={0}
                    step={priceUnit === "kg" ? 50 : 0.5}
                    value={
                      priceUnit === "kg"
                        ? Math.round(yieldPerAcre * 100)
                        : yieldPerAcre
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setYieldPerAcre(priceUnit === "kg" ? val / 100 : val);
                    }}
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profit-acreage"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {t.market.acreage}
                  </label>
                  <input
                    id="profit-acreage"
                    type="number"
                    min={0.5}
                    max={500}
                    step={0.5}
                    value={acreage}
                    onChange={(e) => setAcreage(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profit-cost"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {t.market.inputCost}
                  </label>
                  <input
                    id="profit-cost"
                    type="number"
                    min={0}
                    step={500}
                    value={inputCostPerAcre}
                    onChange={(e) =>
                      setInputCostPerAcre(Number(e.target.value) || 0)
                    }
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profit-transport"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t.market.transportCostLabel}
                </label>
                <input
                  id="profit-transport"
                  type="number"
                  min={0}
                  step={100}
                  value={transportCost}
                  onChange={(e) => setTransportCost(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                />
              </div>
            </div>

            <div className="glass-panel relative z-10 mt-5 space-y-3 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">{t.market.estYield}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {priceUnit === "kg"
                    ? `${Math.round(estYieldQuintals * 100).toLocaleString("en-IN")} ${t.market.estYieldKgUnit}`
                    : `${estYieldQuintals.toFixed(1)} ${t.common.quintals}`}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">{t.market.grossRevenue}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  ₹{grossRevenue.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">{t.market.totalInputCost}</span>
                <span className="font-bold text-[#D97706] dark:text-amber-400">
                  - ₹{totalInputCost.toLocaleString("en-IN")}
                </span>
              </div>
              {safeTransportCost > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.market.transportCostLabel}
                  </span>
                  <span className="font-bold text-[#D97706] dark:text-amber-400">
                    - ₹{safeTransportCost.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              <div className="border-t border-slate-200/80 pt-3 dark:border-slate-700/80">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#064E3B] dark:text-emerald-300">
                    {t.market.netProfit}
                  </span>
                  <span
                    className={`text-xl font-extrabold ${
                      netProfit >= 0
                        ? "text-[#064E3B] dark:text-emerald-300"
                        : "text-[#DC2626] dark:text-red-400"
                    }`}
                  >
                    ₹{netProfit.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">{t.market.profitMargin}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      marginPercent > 30
                        ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                        : marginPercent >= 15
                          ? "bg-amber-500/15 text-[#D97706] dark:text-amber-300"
                          : "bg-rose-500/15 text-[#DC2626] dark:text-red-300"
                    }`}
                  >
                    {marginPercent}% •{" "}
                    {marginPercent > 30
                      ? t.market.marginStrong
                      : marginPercent >= 15
                        ? t.market.marginHealthy
                        : t.market.marginTight}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={grossRevenue <= 0}
                onClick={() => {
                  const qtyInUnit =
                    priceUnit === "kg"
                      ? Math.round(estYieldQuintals * 100)
                      : Number(estYieldQuintals.toFixed(2));
                  const rateInUnit =
                    priceUnit === "kg"
                      ? Number((calcPricePerQuintal / 100).toFixed(2))
                      : Math.round(calcPricePerQuintal);
                  void addKhataEntry({
                    type: "sale",
                    crop: calcCropName,
                    amount: Math.round(grossRevenue),
                    quantity: qtyInUnit,
                    quantityUnit: priceUnit,
                    ratePerUnit: rateInUnit,
                    note: selectedRecord
                      ? `${selectedRecord.market}${selectedRecord.state ? `, ${selectedRecord.state}` : ""}`
                      : undefined,
                    entryDate: new Date().toISOString().slice(0, 10),
                  });
                  showToast(t.khata.loggedFromMandiToast, "success");
                }}
                className="mt-2 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full border border-emerald-700/25 bg-white/85 px-4 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 active:scale-[0.98] disabled:opacity-50 dark:border-emerald-400/25 dark:bg-[#101813] dark:text-emerald-300 dark:hover:bg-white/10"
              >
                <BookOpenText className="h-3.5 w-3.5 shrink-0" />
                <span>{t.khata.logToKhataBtn}</span>
              </button>
            </div>

            {/* Smart Profit Suggestions Panel */}
            <div className="glass-panel relative z-10 mt-4 space-y-3 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                {t.market.smartSuggestionsTitle}
              </h3>

              {/* 1. Best Mandi Arbitrage Alert */}
              {bestArbitrageMandi && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    extraArbitrageGain > 0
                      ? "border-emerald-400/50 bg-emerald-500/12 text-slate-800 dark:bg-emerald-500/15 dark:text-slate-100"
                      : "border-white/60 bg-white/55 text-slate-700 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200"
                  }`}
                >
                  <p className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                    {t.market.bestMandiTitle}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {extraArbitrageGain > 0
                      ? t("market.bestMandiDesc", {
                          market: bestArbitrageMandi.market,
                          price: `₹${bestArbitrageMandi.modalPrice.toLocaleString("en-IN")}/${t.market.perQuintalShort} (₹${(bestArbitrageMandi.modalPrice / 100).toFixed(2)}/${t.market.perKgShort})`,
                          extra: `₹${extraArbitrageGain.toLocaleString("en-IN")}`,
                        })
                      : t("market.bestMandiOptimal", {
                          commodity: calcCropName,
                        })}
                  </p>
                </div>
              )}

              {/* 2. Break-Even Price Indicator */}
              <div className="rounded-xl border border-white/60 bg-white/55 p-3 text-xs dark:border-white/10 dark:bg-slate-900/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    {t.market.breakEvenTitle}
                  </span>
                  <span className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                    ₹{Math.round(breakEvenQtl).toLocaleString("en-IN")}/
                    {t.market.perQuintalShort} · ₹
                    {(breakEvenQtl / 100).toFixed(2)}/{t.market.perKgShort}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {t.market.breakEvenDesc}
                </p>
              </div>

              {/* 3. Sell Now vs. Cold Storage Hold Tip */}
              {selectedRecord && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    suggestColdStorageHold
                      ? "border-amber-400/50 bg-amber-500/12 text-slate-800 dark:bg-amber-500/15 dark:text-slate-100"
                      : "border-white/60 bg-white/55 text-slate-700 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200"
                  }`}
                >
                  <p className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-slate-100">
                    <Warehouse className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    {t.market.coldStorageTipTitle}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {suggestColdStorageHold
                      ? t("market.coldStorageHoldDesc", {
                          min: `₹${formatPriceValue(selectedRecord.minPrice)}`,
                          max: `₹${formatPriceValue(selectedRecord.maxPrice)}`,
                        })
                      : t.market.coldStorageSellDesc}
                  </p>
                  {suggestColdStorageHold && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("storage")}
                      className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <span>{t.market.findColdStorageCta}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}

              {/* 4. Margin Action Tip */}
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {marginPercent > 30
                  ? t.market.marginTipStrong
                  : marginPercent >= 15
                    ? t.market.marginTipHealthy
                    : t.market.marginTipTight}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

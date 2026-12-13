"use client";

import React, { useMemo, useState } from "react";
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
  Calculator,
  Filter,
  Info,
  MapPin,
  Radio,
  RefreshCw,
  RotateCcw,
  TrendingUp,
  X,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { WheatStalkFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import {
  ALL_INDIA_STATES_AND_UTS,
  normalizeIndianStateName,
} from "@/lib/india-states";
import type { MandiPriceRecord } from "@/lib/types";

export function MarketPricesView() {
  const {
    t,
    location,
    farmProfile,
    mandiData,
    mandiLoading,
    mandiError,
    mandiFilters,
    fetchMandiPrices,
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

  const records = useMemo(() => mandiData?.records ?? [], [mandiData]);
  const trend7d = useMemo(() => mandiData?.trend7d ?? [], [mandiData]);

  const selectedRecord: MandiPriceRecord | null = useMemo(() => {
    if (records.length === 0) return null;
    if (selectedRecordId) {
      const found = records.find((r) => r.id === selectedRecordId);
      if (found) return found;
    }
    return records[0];
  }, [records, selectedRecordId]);

  const chartSeries = useMemo(() => {
    if (records.length === 0) return [];
    const targetCommodity = selectedRecord?.commodity;
    const sameCommodity = targetCommodity
      ? records.filter(
          (r) => r.commodity.toLowerCase() === targetCommodity.toLowerCase()
        )
      : [];
    const source = sameCommodity.length >= 2 ? sameCommodity : records;
    return source.slice(0, 8).map((r) => ({
      label:
        sameCommodity.length >= 2
          ? `${r.market.slice(0, 12)}${r.arrivalDate ? ` (${r.arrivalDate.slice(0, 5)})` : ""}`
          : `${r.commodity.slice(0, 12)} (${r.market.slice(0, 8)})`,
      Min: r.minPrice,
      Modal: r.modalPrice,
      Max: r.maxPrice,
    }));
  }, [records, selectedRecord]);

  const calcCropName =
    customCropName ?? selectedRecord?.commodity ?? farmProfile.primaryCrop ?? "Wheat";
  const calcPricePerQuintal =
    customPrice ?? selectedRecord?.modalPrice ?? 0;

  const estYieldQuintals = Math.max(0, acreage) * Math.max(0, yieldPerAcre);
  const grossRevenue = Math.round(
    estYieldQuintals * Math.max(0, calcPricePerQuintal)
  );
  const totalInputCost = Math.round(
    Math.max(0, acreage) * Math.max(0, inputCostPerAcre)
  );
  const netProfit = grossRevenue - totalInputCost;
  const marginPercent =
    grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;

  const handleStateChange = (nextState: string) => {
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

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      {
        state: stateFilter,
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white px-3 py-1 text-xs font-bold text-[#064E3B] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300">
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
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/10 bg-white px-3.5 py-2 text-xs font-bold text-[#064E3B] shadow-xs transition-all duration-300 hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300 dark:hover:bg-[#1B2A24]"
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <form
            onSubmit={handleApplyFilters}
            className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm transition-all duration-300 dark:border-emerald-400/15 dark:bg-[#131E1A]"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <select
                value={stateFilter}
                onChange={(e) => handleStateChange(e.target.value)}
                aria-label="Filter by State or Union Territory"
                className="rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
              >
                <option value="">{t.market.allIndiaOption}</option>
                {ALL_INDIA_STATES_AND_UTS.map((stateName) => (
                  <option key={stateName} value={stateName}>
                    {stateName}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={districtFilter}
                onChange={(e) => updateDraftField("district", e.target.value)}
                placeholder={t.market.districtPlaceholder}
                aria-label={t.market.districtPlaceholder}
                className="rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
              />
              <input
                type="text"
                value={commodityFilter}
                onChange={(e) => updateDraftField("commodity", e.target.value)}
                placeholder={t.market.commodityPlaceholder}
                aria-label={t.market.commodityPlaceholder}
                className="rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
              />
              <input
                type="text"
                value={marketFilter}
                onChange={(e) => updateDraftField("market", e.target.value)}
                placeholder={t.market.marketPlaceholder}
                aria-label={t.market.marketPlaceholder}
                className="rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
              />
              <button
                type="submit"
                disabled={mandiLoading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] px-3 py-2 text-xs font-bold text-white transition-all duration-300 hover:bg-[#043b2d] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Filter className="h-3.5 w-3.5" />
                {t.common.apply}
              </button>
              <button
                type="button"
                disabled={mandiLoading}
                onClick={handleClearFilters}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-xs font-bold text-slate-600 transition-all duration-300 hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-slate-300 dark:hover:bg-[#1B2A24]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.common.clear}
              </button>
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
              <div className="mt-4 space-y-2.5">
                <div className="shimmer-skeleton h-10 w-full rounded-xl" />
                <div className="shimmer-skeleton h-12 w-full rounded-xl" />
                <div className="shimmer-skeleton h-12 w-full rounded-xl" />
                <div className="shimmer-skeleton h-12 w-full rounded-xl" />
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2.5 pr-3">{t.market.colCommodity}</th>
                      <th className="py-2.5 pr-3">{t.market.colMandiState}</th>
                      <th className="py-2.5 pr-3 text-right">{t.market.colMinMax}</th>
                      <th className="py-2.5 text-right">{t.market.colModalPrice}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {records.map((rec) => {
                      const active = selectedRecord?.id === rec.id;
                      return (
                        <tr
                          key={rec.id}
                          onClick={() => handleSelectRow(rec)}
                          className={`cursor-pointer transition ${
                            active
                              ? "bg-emerald-50/80 dark:bg-emerald-950/50"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                          }`}
                        >
                          <td className="py-3 pr-3">
                            <p className="font-bold text-slate-900 dark:text-slate-100">
                              {rec.commodity}
                            </p>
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
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400">
                            ₹{rec.minPrice.toLocaleString("en-IN")} – ₹
                            {rec.maxPrice.toLocaleString("en-IN")}
                          </td>
                          <td className="py-3 text-right font-extrabold text-[#064E3B] dark:text-emerald-300">
                            ₹{rec.modalPrice.toLocaleString("en-IN")}
                            <span className="block text-[10px] font-medium text-slate-400 dark:text-slate-500">
                              / {t.common.quintals}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {!mandiError && records.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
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
              </div>
            )}
          </form>

          {/* 7-Day Trend / Market Comparison Chart */}
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-all duration-300 dark:border-emerald-400/15 dark:bg-[#131E1A]">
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
                    ? t("market.reportingFor", {
                        commodity: selectedRecord.commodity,
                      })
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
                    data={trend7d}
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
                        `₹${Number(val).toLocaleString("en-IN")}`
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
                        `₹${Number(val).toLocaleString("en-IN")}`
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
        <div className="lg:col-span-5">
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-all duration-300 dark:border-emerald-400/15 dark:bg-[#131E1A]">
            <WheatStalkFlourish className="absolute -bottom-3 -right-3 h-28 w-24 text-amber-600 opacity-10 dark:text-amber-400 dark:opacity-10" />
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
              <Calculator className="h-5 w-5 text-[#D97706]" />
              {t.market.profitEstimatorTitle}
            </h2>
            {selectedRecord && (
              <p className="mt-1 text-xs font-semibold text-[#10B981]">
                {t("market.autoPopulated", {
                  market: selectedRecord.market,
                  price: selectedRecord.modalPrice.toLocaleString("en-IN"),
                })}
              </p>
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
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profit-price"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {t.market.modalPriceInputLabel}
                  </label>
                  <input
                    id="profit-price"
                    type="number"
                    min={0}
                    step={50}
                    value={calcPricePerQuintal}
                    onChange={(e) =>
                      setCustomPrice(Number(e.target.value) || 0)
                    }
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profit-yield"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {t.market.yieldInputLabel}
                  </label>
                  <input
                    id="profit-yield"
                    type="number"
                    min={0}
                    step={0.5}
                    value={yieldPerAcre}
                    onChange={(e) =>
                      setYieldPerAcre(Number(e.target.value) || 0)
                    }
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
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
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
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
                    className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-5 space-y-3 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/80">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">{t.market.estYield}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {estYieldQuintals.toFixed(1)} {t.common.quintals}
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

              <div className="border-t border-slate-200 pt-3 dark:border-slate-700">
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
                      marginPercent >= 30
                        ? "bg-emerald-50 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300"
                        : marginPercent >= 0
                          ? "bg-amber-50 text-[#D97706] dark:bg-amber-950/70 dark:text-amber-300"
                          : "bg-red-50 text-[#DC2626] dark:bg-red-950/70 dark:text-red-300"
                    }`}
                  >
                    {marginPercent}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

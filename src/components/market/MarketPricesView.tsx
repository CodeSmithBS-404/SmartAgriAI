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
} from "lucide-react";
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

  const locationSyncKey = `${location.state}|${location.city}`;
  const [filterOverride, setFilterOverride] = useState<{
    syncKey: string;
    state: string;
    commodity: string;
    market: string;
  } | null>(null);

  const activeOverride =
    filterOverride && filterOverride.syncKey === locationSyncKey
      ? filterOverride
      : null;

  const stateFilter = normalizeIndianStateName(
    activeOverride ? activeOverride.state : mandiFilters.state
  );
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
    setFilterOverride({
      syncKey: locationSyncKey,
      state: normalizedState,
      commodity: commodityFilter,
      market: marketFilter,
    });
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      {
        state: normalizedState,
        district:
          normalizedState &&
          normalizedState === normalizeIndianStateName(location.state)
            ? location.district || location.city
            : "",
        commodity: commodityFilter,
        market: marketFilter,
      },
      true
    );
  };

  const updateDraftField = (
    field: "commodity" | "market",
    val: string
  ) => {
    setFilterOverride({
      syncKey: locationSyncKey,
      state: stateFilter,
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
        district: "",
        commodity: commodityFilter,
        market: marketFilter,
      },
      true
    );
  };

  const handleClearFilters = () => {
    setFilterOverride({
      syncKey: locationSyncKey,
      state: "",
      commodity: "",
      market: "",
    });
    setSelectedRecordId(null);
    setCustomCropName(null);
    setCustomPrice(null);
    void fetchMandiPrices(
      { state: "", district: "", commodity: "", market: "" },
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#064E3B]">
            {t.market.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live AGMARKNET wholesale prices (data.gov.in) &amp; profit estimator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#064E3B] ring-1 ring-slate-200">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            {[location.city, location.state].filter(Boolean).join(", ")}
          </span>

          {mandiData?.source === "live" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-200">
              <Radio className="h-3.5 w-3.5 text-[#10B981]" />
              Live AGMARKNET Feed
            </span>
          )}
          <button
            type="button"
            disabled={mandiLoading}
            onClick={() =>
              void fetchMandiPrices(
                {
                  state: stateFilter,
                  district:
                    stateFilter === normalizeIndianStateName(location.state)
                      ? location.district || location.city
                      : "",
                  commodity: commodityFilter,
                  market: marketFilter,
                },
                true
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#064E3B] shadow-xs ring-1 ring-slate-200/80 transition hover:bg-emerald-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${mandiLoading ? "animate-spin" : ""}`}
            />
            Refresh Prices
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <form
            onSubmit={handleApplyFilters}
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              <select
                value={stateFilter}
                onChange={(e) => handleStateChange(e.target.value)}
                aria-label="Filter by State or Union Territory"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
              >
                <option value="">All India</option>
                {ALL_INDIA_STATES_AND_UTS.map((stateName) => (
                  <option key={stateName} value={stateName}>
                    {stateName}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={commodityFilter}
                onChange={(e) => updateDraftField("commodity", e.target.value)}
                placeholder="Commodity (e.g. Wheat)"
                aria-label="Filter by commodity"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={marketFilter}
                onChange={(e) => updateDraftField("market", e.target.value)}
                placeholder="Market / Mandi"
                aria-label="Filter by market"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={mandiLoading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#043b2d] disabled:opacity-60"
              >
                <Filter className="h-3.5 w-3.5" />
                Apply
              </button>
              <button
                type="button"
                disabled={mandiLoading}
                onClick={handleClearFilters}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            {mandiData?.source === "live" &&
              mandiData.notice &&
              !mandiLoading && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50/80 px-3.5 py-2.5 text-xs font-semibold text-[#064E3B] ring-1 ring-emerald-200"
                >
                  <Info className="h-4 w-4 shrink-0 text-[#10B981]" />
                  <span>{mandiData.notice}</span>
                </div>
              )}

            {mandiData?.source === "fallback" && !mandiLoading && (
              <div
                role="status"
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200"
              >
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>
                    {mandiData.notice ||
                      "Showing cached indicative mandi prices — AGMARKNET is temporarily unreachable."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void fetchMandiPrices(
                      {
                        state: stateFilter,
                        district:
                          stateFilter === normalizeIndianStateName(location.state)
                            ? location.district || location.city
                            : "",
                        commodity: commodityFilter,
                        market: marketFilter,
                      },
                      true
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-950 transition hover:bg-amber-200"
                >
                  <RefreshCw className="h-3 w-3" />
                  Try Live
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
                  Retry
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
                    <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 pr-3">Commodity</th>
                      <th className="py-2.5 pr-3">Mandi / State</th>
                      <th className="py-2.5 pr-3 text-right">Min – Max</th>
                      <th className="py-2.5 text-right">Modal Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {records.map((rec) => {
                      const active = selectedRecord?.id === rec.id;
                      return (
                        <tr
                          key={rec.id}
                          onClick={() => handleSelectRow(rec)}
                          className={`cursor-pointer transition ${
                            active ? "bg-emerald-50/80" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="py-3 pr-3">
                            <p className="font-bold text-slate-900">
                              {rec.commodity}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {rec.variety}
                              {rec.arrivalDate ? ` • ${rec.arrivalDate}` : ""}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-xs text-slate-600">
                            {rec.market}
                            <span className="block text-[11px] text-slate-400">
                              {rec.district ? `${rec.district}, ` : ""}
                              {rec.state}
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-right text-xs font-medium text-slate-500">
                            ₹{rec.minPrice.toLocaleString("en-IN")} – ₹
                            {rec.maxPrice.toLocaleString("en-IN")}
                          </td>
                          <td className="py-3 text-right font-extrabold text-[#064E3B]">
                            ₹{rec.modalPrice.toLocaleString("en-IN")}
                            <span className="block text-[10px] font-medium text-slate-400">
                              / Quintal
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
                          No AGMARKNET records matched these filters. Click{" "}
                          <strong>Clear</strong> to load national mandi records.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </form>

          {/* 7-Day Trend / Market Comparison Chart */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#064E3B]">
                  <TrendingUp className="h-4 w-4 text-[#10B981]" />
                  {trend7d.length >= 2
                    ? "AGMARKNET Arrival Date Price Trend (₹ / Quintal)"
                    : "Wholesale Price Range by Market (₹ / Quintal)"}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedRecord
                    ? `Reporting prices for ${selectedRecord.commodity}`
                    : "AGMARKNET Min / Modal / Max breakdown"}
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
                      name="Modal Price"
                      stroke="#064E3B"
                      strokeWidth={2.5}
                      fill="url(#modalFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="maxPrice"
                      name="Max Price"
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
                      fill="#A7F3D0"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                    />
                    <Bar
                      dataKey="Modal"
                      fill="#064E3B"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                    />
                    <Bar
                      dataKey="Max"
                      fill="#D97706"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-slate-500">
                Select or load AGMARKNET records above to plot min/modal/max
                prices.
              </p>
            )}
          </div>
        </div>

        {/* Right: Profit Estimator */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B]">
              <Calculator className="h-5 w-5 text-[#D97706]" />
              {t.market.profitEstimatorTitle}
            </h2>
            {selectedRecord && (
              <p className="mt-1 text-xs font-semibold text-[#10B981]">
                Auto-populated from {selectedRecord.market} (₹
                {selectedRecord.modalPrice.toLocaleString("en-IN")}/qtl)
              </p>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="profit-crop-name"
                  className="text-xs font-semibold text-slate-600"
                >
                  Crop Name
                </label>
                <input
                  id="profit-crop-name"
                  type="text"
                  value={calcCropName}
                  onChange={(e) => setCustomCropName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profit-price"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Modal Price (₹ / Quintal)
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profit-yield"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Yield (Qtl / Acre)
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profit-acreage"
                    className="text-xs font-semibold text-slate-600"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profit-cost"
                    className="text-xs font-semibold text-slate-600"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{t.market.estYield}</span>
                <span className="font-bold text-slate-900">
                  {estYieldQuintals.toFixed(1)} Quintals
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{t.market.grossRevenue}</span>
                <span className="font-bold text-slate-900">
                  ₹{grossRevenue.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Total Input Cost</span>
                <span className="font-bold text-[#D97706]">
                  - ₹{totalInputCost.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#064E3B]">
                    {t.market.netProfit}
                  </span>
                  <span
                    className={`text-xl font-extrabold ${
                      netProfit >= 0 ? "text-[#064E3B]" : "text-[#DC2626]"
                    }`}
                  >
                    ₹{netProfit.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{t.market.profitMargin}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      marginPercent >= 30
                        ? "bg-emerald-50 text-[#064E3B]"
                        : marginPercent >= 0
                          ? "bg-amber-50 text-[#D97706]"
                          : "bg-red-50 text-[#DC2626]"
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

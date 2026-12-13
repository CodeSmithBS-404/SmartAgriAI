"use client";

import React, {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Crosshair,
  Droplets,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  SlidersHorizontal,
  SprayCan,
  Sprout,
  ThermometerSun,
  TrendingDown,
  TrendingUp,
  Warehouse,
  Wind,
} from "lucide-react";
import {
  BotanicalDivider,
  LeafSproutFlourish,
  WheatStalkFlourish,
} from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import type { MandiPriceRecord } from "@/lib/types";
import { WeatherForecastChart } from "./WeatherForecastChart";

const TICKER_INTERVAL_MS = 4500;

function computeRecordTrend(
  record: MandiPriceRecord,
  steadyLabel: string
): {
  label: string;
  positive: boolean;
} {
  const mid = (record.minPrice + record.maxPrice) / 2;
  if (!mid || !Number.isFinite(mid)) {
    return { label: steadyLabel, positive: true };
  }
  const diffPct = ((record.modalPrice - mid) / mid) * 100;
  if (Math.abs(diffPct) < 0.4) {
    return { label: steadyLabel, positive: true };
  }
  const sign = diffPct > 0 ? "+" : "";
  return {
    label: `${sign}${diffPct.toFixed(1)}%`,
    positive: diffPct >= 0,
  };
}

export function DashboardView() {
  const {
    t,
    farmProfile,
    displayName,
    profileLoading,
    weather,
    weatherLoading,
    gpsDetecting,
    location,
    refreshWeather,
    detectCurrentLocation,
    setActiveTab,
    latestCropPlan,
    mandiData,
    mandiLoading,
  } = useApp();

  const [tickerIndex, setTickerIndex] = useState(0);
  const [tickerPaused, setTickerPaused] = useState(false);

  const clientHour = useSyncExternalStore(
    () => () => {},
    () => new Date().getHours(),
    () => 9
  );
  const greeting =
    clientHour < 12
      ? t.greetingMorning
      : clientHour < 17
        ? t.greetingAfternoon
        : t.greetingEvening;

  const firstName = displayName.split(" ")[0] || t.common.farmerFallback;

  // Build up to 6 diverse crops for the user's selected location for the rotating feed
  const tickerItems = useMemo(() => {
    const records = mandiData?.records ?? [];
    if (records.length === 0) return [];
    const seenCommodities = new Set<string>();
    const unique: MandiPriceRecord[] = [];
    for (const r of records) {
      const key = r.commodity.toLowerCase();
      if (!seenCommodities.has(key)) {
        seenCommodities.add(key);
        unique.push(r);
      }
      if (unique.length >= 6) break;
    }
    if (unique.length < 4) {
      for (const r of records) {
        if (!unique.some((u) => u.id === r.id)) {
          unique.push(r);
        }
        if (unique.length >= 6) break;
      }
    }
    return unique;
  }, [mandiData]);

  useEffect(() => {
    if (tickerPaused || tickerItems.length <= 1) return;
    const id = window.setInterval(() => {
      setTickerIndex((idx) => (idx + 1) % tickerItems.length);
    }, TICKER_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [tickerPaused, tickerItems.length]);

  const isIndiaLocation = (location.country || "IN").toUpperCase() === "IN";

  const activeTickerIdx =
    tickerItems.length > 0 ? tickerIndex % tickerItems.length : 0;
  const activeTicker = tickerItems[activeTickerIdx] ?? null;
  const activeTrend = activeTicker
    ? computeRecordTrend(activeTicker, t.dashboard.steadyTrend)
    : null;

  const alertStyles =
    weather?.smartAlert.severity === "danger"
      ? "bg-red-50 text-red-950 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-100 dark:ring-red-800/70"
      : weather?.smartAlert.severity === "warning"
        ? "bg-amber-50 text-amber-950 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-100 dark:ring-amber-800/70"
        : "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-100 dark:ring-emerald-800/70";

  // Actionable Spray & Field Window calculations
  const spraySafe = weather
    ? weather.windKmh <= 15 && weather.rainRiskPercent < 30
    : false;
  const avoidSpray = weather
    ? weather.windKmh > 15 || weather.rainRiskPercent >= 30
    : false;
  const highHeatOrDry = weather
    ? weather.currentTemp >= 33 || weather.humidity <= 40
    : false;
  const rainIrrigationHold = weather ? weather.rainRiskPercent >= 55 : false;

  return (
    <div className="space-y-6">
      {/* Hero Status Bar */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-800/30 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] p-5 text-white shadow-md dark:border-emerald-400/20 dark:from-[#0C241B] dark:via-[#0F3124] dark:to-[#131E1A] sm:p-7">
        {/* Decorative Botanical Corner Flourishes */}
        <WheatStalkFlourish
          sway
          className="absolute -bottom-3 right-2 h-36 w-32 text-emerald-100 opacity-12"
        />
        <LeafSproutFlourish
          className="absolute -left-2 -top-2 h-24 w-24 text-amber-200 opacity-10"
        />

        <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-100 backdrop-blur-xs">
              <Sprout className="h-3.5 w-3.5 text-amber-300" />
              {farmProfile.farmName} •{" "}
              {location.label || weather?.locationName || location.city}
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {profileLoading && displayName === "Farmer" ? (
                <span className="inline-block h-8 w-56 animate-pulse rounded-lg bg-white/20 align-middle" />
              ) : (
                `${greeting}, ${firstName}`
              )}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90">
              {t.dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {weatherLoading && !weather ? (
              <div className="h-14 w-48 animate-pulse rounded-2xl border border-white/15 bg-white/15" />
            ) : weather ? (
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-xs">
                <ThermometerSun className="h-8 w-8 text-[#FBBF24]" />
                <div>
                  <p className="text-2xl font-extrabold leading-none">
                    {weather.currentTemp}°C
                  </p>
                  <p className="mt-1 text-xs font-medium text-emerald-100">
                    {weather.condition} • {weather.humidity}% RH
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs text-emerald-100">
                {t.dashboard.weatherUnavailable}
              </div>
            )}

            <button
              type="button"
              onClick={detectCurrentLocation}
              disabled={gpsDetecting || weatherLoading}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              {gpsDetecting ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#10B981]" />
              ) : (
                <Crosshair className="h-4 w-4 text-[#10B981]" />
              )}
              <span>{t.dashboard.useCurrentLocation}</span>
            </button>

            <button
              type="button"
              onClick={() => void refreshWeather()}
              disabled={weatherLoading}
              aria-label={t.common.sync}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${weatherLoading ? "animate-spin" : ""}`}
              />
              <span>{t.common.sync}</span>
            </button>
          </div>
        </div>

        {/* Live Weather Smart Action Alert Banner */}
        {weather && (
          <div
            className={`relative z-10 mt-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm shadow-xs ${alertStyles}`}
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{weather.smartAlert.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed sm:text-sm">
                {weather.smartAlert.message}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 4 KPI Cards */}
      <section className="animate-fade-slide-up grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("advisor")}
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_12px_28px_-12px_rgba(16,185,129,0.28)] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:hover:border-emerald-400/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.dashboard.soilHealthScore}
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
              <Activity className="h-4 w-4 text-[#10B981]" />
            </div>
          </div>
          {latestCropPlan ? (
            <>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {latestCropPlan.soilHealthScore}
                <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                  {" "}
                  / 100
                </span>
              </p>
              <p className="mt-1.5 inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
                {t.dashboard.topCropPrefix} {latestCropPlan.recommendations[0]?.crop}
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                {t.dashboard.analyzeSoil}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.analyzeSoilDesc}
              </p>
            </>
          )}
        </button>

        <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(217,119,6,0.22)] dark:border-emerald-400/15 dark:bg-[#131E1A]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.dashboard.moistureRainRisk}
            </span>
            <div className="rounded-xl bg-amber-50 p-2.5 text-[#D97706] dark:bg-amber-950/70 dark:text-amber-400">
              <CloudRain className="h-4 w-4" />
            </div>
          </div>
          {weatherLoading && !weather ? (
            <div className="mt-3 space-y-2">
              <div className="shimmer-skeleton h-8 w-24 rounded-lg" />
              <div className="shimmer-skeleton h-4 w-36 rounded-lg" />
            </div>
          ) : weather ? (
            <>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {weather.rainRiskPercent}%
                <span className="ml-1.5 text-xs font-bold text-[#D97706] dark:text-amber-400">
                  {t.dashboard.risk24h}
                </span>
              </p>
              <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.dashboard.humidityLabel} {weather.humidity}% • {t.dashboard.windLabel}{" "}
                {weather.windKmh} km/h
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-xl font-extrabold text-slate-400">—</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.waitingWeather}
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_12px_28px_-12px_rgba(16,185,129,0.28)] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:hover:border-emerald-400/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.dashboard.activeCropStage}
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-[#10B981] dark:bg-emerald-950/70">
              <Sprout className="h-4 w-4" />
            </div>
          </div>
          {profileLoading ? (
            <div className="mt-3 space-y-2">
              <div className="shimmer-skeleton h-7 w-28 rounded-lg" />
              <div className="shimmer-skeleton h-4 w-36 rounded-lg" />
            </div>
          ) : (
            <>
              <p className="mt-3 truncate text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {farmProfile.primaryCrop}
              </p>
              <p className="mt-1.5 truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                {farmProfile.cropStage} • {farmProfile.acreage} {t.common.acres}
              </p>
            </>
          )}
        </button>

        {/* Live-Rotating Homepage Mandi Price Feed */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab("market")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveTab("market");
            }
          }}
          onMouseEnter={() => setTickerPaused(true)}
          onMouseLeave={() => setTickerPaused(false)}
          onFocus={() => setTickerPaused(true)}
          onBlur={() => setTickerPaused(false)}
          className="relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-emerald-900/10 bg-white p-5 text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_12px_28px_-12px_rgba(16,185,129,0.28)] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:hover:border-emerald-400/40"
        >
          <WheatStalkFlourish className="absolute -bottom-2 -right-2 h-24 w-20 text-amber-600 opacity-10 dark:text-amber-400 dark:opacity-10" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.dashboard.topMarketPrice}
              </span>
              {!isIndiaLocation && (
                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800">
                  {t.dashboard.allIndiaTag}
                </span>
              )}
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                mandiData?.source === "live"
                  ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800"
                  : "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                    mandiData?.source === "live"
                      ? "bg-[#10B981]"
                      : "bg-[#D97706]"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    mandiData?.source === "live"
                      ? "bg-[#10B981]"
                      : "bg-[#D97706]"
                  }`}
                />
              </span>
              {mandiData?.source === "live" ? t.dashboard.liveTag : t.dashboard.feedTag}
            </span>
          </div>

          {mandiLoading && !activeTicker ? (
            <div className="mt-3 space-y-2">
              <div className="shimmer-skeleton h-8 w-28 rounded-lg" />
              <div className="shimmer-skeleton h-4 w-36 rounded-lg" />
            </div>
          ) : activeTicker ? (
            <div className="mt-2.5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTicker.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                      ₹{activeTicker.modalPrice.toLocaleString("en-IN")}
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                        {" "}
                        / {t.common.quintalShort}
                      </span>
                    </p>
                    {activeTrend && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          activeTrend.positive
                            ? "bg-emerald-50 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300"
                            : "bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                        }`}
                      >
                        {activeTrend.positive ? (
                          <TrendingUp className="h-3 w-3 text-[#10B981]" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-[#D97706]" />
                        )}
                        {activeTrend.label}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                    {activeTicker.commodity}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {activeTicker.market}
                    {activeTicker.state ? `, ${activeTicker.state}` : ""}
                  </p>
                </motion.div>
              </AnimatePresence>

              {tickerItems.length > 1 && (
                <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                  <div className="flex items-center gap-1">
                    {tickerItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`Show ${item.commodity}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTickerIndex(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activeTickerIdx
                            ? "w-4 bg-[#10B981]"
                            : "w-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Previous crop price"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTickerIndex(
                          (idx) =>
                            (idx - 1 + tickerItems.length) % tickerItems.length
                        );
                      }}
                      className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#064E3B] dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next crop price"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTickerIndex(
                          (idx) => (idx + 1) % tickerItems.length
                        );
                      }}
                      className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#064E3B] dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <p className="mt-3 text-xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                {t.dashboard.viewMandiPrices}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.viewMandiDesc}
              </p>
            </>
          )}
        </div>
      </section>

      <BotanicalDivider label={t.dashboard.fieldAdvisories} />

      {/* Actionable Spray & Field Window Card */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-all duration-300 dark:border-emerald-400/15 dark:bg-[#131E1A] sm:p-6">
        <LeafSproutFlourish className="absolute -bottom-2 -right-2 h-24 w-24 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
              <SprayCan className="h-5 w-5 text-[#10B981]" />
              {t.dashboard.sprayWindowTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {t.dashboard.sprayWindowSubtitle}
            </p>
          </div>
          {weather && (
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                <Wind className="h-3.5 w-3.5 text-[#10B981]" />
                {weather.windKmh} km/h
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                <Droplets className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                {weather.humidity}% RH
              </span>
            </div>
          )}
        </div>

        {weatherLoading && !weather ? (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="shimmer-skeleton h-24 rounded-2xl" />
            <div className="shimmer-skeleton h-24 rounded-2xl" />
          </div>
        ) : weather ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Spray Recommendation Badge */}
            <div
              className={`flex items-start gap-3.5 rounded-2xl p-4 ring-1 ${
                spraySafe
                  ? "bg-emerald-50/70 ring-emerald-200 dark:bg-emerald-950/40 dark:ring-emerald-800/70"
                  : "bg-red-50/70 ring-red-200 dark:bg-red-950/40 dark:ring-red-800/70"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  spraySafe
                    ? "bg-[#10B981] text-white"
                    : "bg-[#DC2626] text-white"
                }`}
              >
                {spraySafe ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <ShieldAlert className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      spraySafe
                        ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                        : "bg-[#DC2626] text-white"
                    }`}
                  >
                    {spraySafe ? t.dashboard.safeToSpray : t.dashboard.avoidSpraying}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                  {spraySafe
                    ? t("dashboard.spraySafeDesc", {
                        wind: weather.windKmh,
                        rain: weather.rainRiskPercent,
                      })
                    : avoidSpray && weather.windKmh > 15
                      ? t("dashboard.sprayWindDesc", { wind: weather.windKmh })
                      : t("dashboard.sprayRainDesc", {
                          rain: weather.rainRiskPercent,
                        })}
                </p>
              </div>
            </div>

            {/* Irrigation Advisory Badge */}
            <div
              className={`flex items-start gap-3.5 rounded-2xl p-4 ring-1 ${
                rainIrrigationHold
                  ? "bg-amber-50/80 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-800/70"
                  : highHeatOrDry
                    ? "bg-amber-50/80 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-800/70"
                    : "bg-emerald-50/70 ring-emerald-200 dark:bg-emerald-950/40 dark:ring-emerald-800/70"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  rainIrrigationHold || highHeatOrDry
                    ? "bg-[#D97706] text-white"
                    : "bg-[#064E3B] text-white dark:bg-emerald-600"
                }`}
              >
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    rainIrrigationHold || highHeatOrDry
                      ? "bg-[#D97706] text-white"
                      : "bg-[#064E3B] text-white dark:bg-emerald-600"
                  }`}
                >
                  {rainIrrigationHold
                    ? t.dashboard.irrigationPause
                    : highHeatOrDry
                      ? t.dashboard.irrigationPrioritize
                      : t.dashboard.irrigationNormal}
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                  {rainIrrigationHold
                    ? t("dashboard.irrigationRainDesc", {
                        rain: weather.rainRiskPercent,
                      })
                    : highHeatOrDry
                      ? t("dashboard.irrigationHeatDesc", {
                          temp: weather.currentTemp,
                          humidity: weather.humidity,
                        })
                      : t("dashboard.irrigationNormalDesc", {
                          temp: weather.currentTemp,
                          humidity: weather.humidity,
                        })}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {t.dashboard.syncWeatherPrompt}
          </p>
        )}
      </section>

      {/* 5-Day Live Weather & Spray Suitability */}
      <WeatherForecastChart />

      <BotanicalDivider label={t.dashboard.quickActionsDivider} />

      {/* Quick Actions Grid */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
          {t.dashboard.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {[
            {
              tab: "scanner" as const,
              title: t.dashboard.scanLeafBtn,
              desc: t.dashboard.scanLeafDesc,
              icon: ScanLine,
              accent: "bg-[#064E3B] text-white dark:bg-emerald-700",
            },
            {
              tab: "advisor" as const,
              title: t.dashboard.cropAdviceBtn,
              desc: t.dashboard.cropAdviceDesc,
              icon: SlidersHorizontal,
              accent: "bg-[#10B981] text-white",
            },
            {
              tab: "chat" as const,
              title: t.dashboard.askAiBtn,
              desc: t.dashboard.askAiDesc,
              icon: MessageSquareText,
              accent: "bg-[#D97706] text-white",
            },
            {
              tab: "market" as const,
              title: t.dashboard.marketBtn,
              desc: t.dashboard.marketDesc,
              icon: TrendingUp,
              accent: "bg-emerald-800 text-white dark:bg-emerald-600",
            },
            {
              tab: "storage" as const,
              title: t.dashboard.storageBtn,
              desc: t.dashboard.storageDesc,
              icon: Warehouse,
              accent: "bg-[#047857] text-white dark:bg-emerald-700",
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.tab}
                type="button"
                onClick={() => setActiveTab(action.tab)}
                className="group flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-white p-5 text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_12px_28px_-12px_rgba(16,185,129,0.28)] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:hover:border-emerald-400/40"
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md shadow-xs transition-transform duration-300 group-hover:scale-105 ${action.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-base font-extrabold text-slate-900 dark:text-slate-100">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {action.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#064E3B] group-hover:text-[#10B981] dark:text-emerald-300">
                  {t.common.open}{" "}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

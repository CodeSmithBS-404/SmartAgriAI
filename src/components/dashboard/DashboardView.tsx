"use client";

import React, {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Crosshair,
  Droplets,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ScanLine,
  SlidersHorizontal,
  Sprout,
  ThermometerSun,
  TrendingDown,
  TrendingUp,
  Warehouse,
  Wind,
} from "lucide-react";
import {
  BotanicalDivider,
  HeroPaddyCluster,
  LeafSproutFlourish,
  MarketSparklineWatermark,
  SoilLayersWatermark,
  WeatherSkyWatermark,
} from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import type { MandiPriceRecord } from "@/lib/types";
import { ActiveCropStageCard } from "./ActiveCropStageCard";

const SprayFieldWindow = dynamic(
  () => import("./SprayFieldWindow").then((m) => m.SprayFieldWindow),
  {
    loading: () => (
      <section className="agri-glass-card p-5 sm:p-6">
        <div className="shimmer-skeleton h-6 w-48 rounded-lg" />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="shimmer-skeleton h-32 rounded-2xl" />
          ))}
        </div>
      </section>
    ),
  },
);

const WeatherForecastChart = dynamic(
  () =>
    import("./WeatherForecastChart").then((m) => m.WeatherForecastChart),
  {
    loading: () => (
      <section className="agri-glass-card p-4 sm:p-6">
        <div className="shimmer-skeleton h-6 w-1/3 rounded-lg" />
        <div className="shimmer-skeleton mt-3 h-56 w-full rounded-xl" />
      </section>
    ),
  }
);

const PestRadarAndTasks = dynamic(
  () => import("./PestRadarAndTasks").then((m) => m.PestRadarAndTasks),
  {
    loading: () => (
      <section className="agri-glass-card p-5 sm:p-6">
        <div className="shimmer-skeleton h-6 w-56 rounded-lg" />
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="shimmer-skeleton h-64 rounded-2xl lg:col-span-7" />
          <div className="shimmer-skeleton h-64 rounded-2xl lg:col-span-5" />
        </div>
      </section>
    ),
  },
);

const SmartSuggestionsCard = dynamic(
  () => import("./SmartSuggestionsCard").then((m) => m.SmartSuggestionsCard),
  {
    loading: () => (
      <section className="agri-glass-card p-4 sm:p-5">
        <div className="shimmer-skeleton h-6 w-48 rounded-lg" />
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer-skeleton h-28 rounded-2xl" />
          ))}
        </div>
      </section>
    ),
  },
);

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
    language,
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
    priceUnit,
    setPriceUnit,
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

  // 24h Rain Risk mini telemetry + 8-bar 3h histogram
  const rainTelemetry = useMemo(() => {
    if (!weather) return null;
    const rawSlots = (weather.hourly48h ?? []).slice(0, 8);
    const buckets =
      rawSlots.length >= 4
        ? Array.from({ length: 8 }, (_, idx) => {
            const slot = rawSlots[idx];
            return {
              label: idx === 0 ? t.dashboard.today : `+${idx * 3}h`,
              prob: Math.round(slot?.rainProb ?? weather.rainRiskPercent),
              timeIso: slot?.timeIso,
            };
          })
        : Array.from({ length: 8 }, (_, idx) => ({
            label: idx === 0 ? t.dashboard.today : `+${idx * 3}h`,
            prob: Math.max(
              5,
              Math.min(
                95,
                Math.round(weather.rainRiskPercent * (0.75 + (idx % 3) * 0.14))
              )
            ),
            timeIso: undefined as string | undefined,
          }));

    let peakIdx = 0;
    for (let i = 1; i < buckets.length; i++) {
      if (buckets[i].prob > buckets[peakIdx].prob) peakIdx = i;
    }

    const peakBucket = buckets[peakIdx];
    const hasRainPeak = peakBucket.prob >= 20;
    const locale =
      language === "hi" ? "hi-IN" : language === "bn" ? "bn-IN" : "en-US";
    let peakWindowLabel = t.dashboard.noRainPeaks;
    if (hasRainPeak) {
      if (peakBucket.timeIso) {
        const start = new Date(peakBucket.timeIso);
        const end = new Date(start.getTime() + 3 * 3600000);
        if (!Number.isNaN(start.getTime())) {
          const fmtTime = (d: Date) =>
            d.toLocaleTimeString(locale, {
              hour: "numeric",
              hour12: true,
            });
          peakWindowLabel = `${t.dashboard.peakRainPrefix} ${fmtTime(start)} – ${fmtTime(end)}`;
        } else {
          peakWindowLabel = `${t.dashboard.peakRainPrefix} +${peakIdx * 3}h`;
        }
      } else {
        peakWindowLabel = `${t.dashboard.peakRainPrefix} +${peakIdx * 3}h – +${(peakIdx + 1) * 3}h`;
      }
    }

    const expectedMm = Number((weather.forecast?.[0]?.rainMm ?? 0).toFixed(1));
    const dewPoint = Math.round(
      weather.dewPoint ??
        weather.currentTemp - (100 - Math.max(5, weather.humidity)) / 5
    );
    const gustKmh = Math.round(
      weather.windGustKmh ?? Math.max(weather.windKmh + 4, weather.windKmh * 1.3)
    );

    const statusKind: "high" | "watch" | "clear" =
      weather.rainRiskPercent >= 45
        ? "high"
        : weather.rainRiskPercent >= 25 || weather.windKmh >= 14
          ? "watch"
          : "clear";

    return {
      buckets,
      expectedMm,
      dewPoint,
      gustKmh,
      peakWindowLabel,
      statusKind,
      conditionBadge:
        weather.rainRiskPercent < 20 && expectedMm === 0
          ? t.dashboard.dryWindow
          : weather.condition,
    };
  }, [language, t.dashboard, weather]);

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

  return (
    <div className="space-y-5 overflow-x-hidden pt-4 sm:pt-6">
      {/* Hero Status Bar — Compact Luminous Emerald-Teal Glass */}
      <section className="glass-hero relative flex min-h-[168px] flex-col justify-end gap-3 overflow-hidden px-5 pb-4 pt-6 sm:min-h-[188px] sm:px-7 sm:pt-8">
        {/* Decorative Animated Paddy / Wheat Cluster, Motes & Botanical Flourish (hidden on < sm so mobile stays uncluttered) */}
        <HeroPaddyCluster className="absolute -bottom-2 right-1 z-0 hidden h-36 w-52 text-amber-200 opacity-35 dark:text-emerald-300 dark:opacity-30 sm:right-4 sm:block sm:h-40 sm:w-56" />
        <LeafSproutFlourish
          sway
          className="absolute -left-2 -top-2 z-0 hidden h-20 w-20 text-amber-200 opacity-20 sm:block"
        />
        {/* 6 Drifting Sunlight & Breeze Motes inside Hero Banner */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <span
            style={{ animationDelay: "0s" }}
            className="animate-mote absolute left-[18%] top-[24%] h-2 w-2 rounded-full bg-amber-200/80 blur-[0.5px]"
          />
          <span
            style={{ animationDelay: "1.4s" }}
            className="animate-mote absolute left-[38%] top-[16%] h-1.5 w-1.5 rounded-full bg-emerald-200/80"
          />
          <span
            style={{ animationDelay: "2.8s" }}
            className="animate-mote absolute left-[54%] top-[32%] h-2 w-2 rounded-full bg-amber-100/75"
          />
          <span
            style={{ animationDelay: "0.9s" }}
            className="animate-mote absolute left-[68%] top-[20%] h-1.5 w-1.5 rounded-full bg-emerald-200/85"
          />
          <span
            style={{ animationDelay: "3.5s" }}
            className="animate-mote absolute left-[76%] top-[54%] h-2 w-2 rounded-full bg-amber-200/80 blur-[0.5px]"
          />
          <span
            style={{ animationDelay: "2.1s" }}
            className="animate-mote absolute left-[28%] top-[68%] h-1.5 w-1.5 rounded-full bg-emerald-100/75"
          />
        </div>

        <div className="relative z-10 flex flex-col items-start gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-50">
              <Sprout className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span className="truncate">
                {farmProfile.farmName} •{" "}
                {location.label || weather?.locationName || location.city}
              </span>
            </span>
            <h1 className="mt-2 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
              {profileLoading && displayName === "Farmer" ? (
                <span className="inline-block h-8 w-56 animate-pulse rounded-lg bg-white/20 align-middle" />
              ) : (
                `${greeting}, ${firstName}`
              )}
            </h1>
            <p className="mt-1.5 text-sm text-emerald-100/90">
              {t.dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {weatherLoading && !weather ? (
              <div className="h-14 w-48 animate-pulse rounded-2xl border border-white/20 bg-white/15" />
            ) : weather ? (
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/15 px-4 py-2.5 md:backdrop-blur-md">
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
              <div className="rounded-2xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs text-emerald-100 md:backdrop-blur-md">
                {t.dashboard.weatherUnavailable}
              </div>
            )}

            <button
              type="button"
              onClick={detectCurrentLocation}
              disabled={gpsDetecting || weatherLoading}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition-[transform,background-color] duration-200 ease-out hover:bg-white/25 active:scale-[0.97] disabled:opacity-60 md:backdrop-blur-md"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition-[transform,background-color] duration-200 ease-out hover:bg-white/25 active:scale-[0.97] disabled:opacity-60 md:backdrop-blur-md"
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

      {/* 4 KPI Cards — Strictly Equal-Height Balanced Bento Grid */}
      <section className="animate-fade-slide-up grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Soil Health — Earthy Terracotta & Sprout Theme */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab("advisor")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveTab("advisor");
            }
          }}
          className="agri-glass-interactive relative flex h-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden bg-gradient-to-br from-amber-500/[0.08] via-emerald-500/[0.04] to-transparent p-4 text-left dark:from-amber-500/[0.08] dark:via-emerald-500/[0.04] dark:to-transparent sm:p-5"
        >
          <SoilLayersWatermark className="absolute -bottom-3 -right-3 hidden h-24 w-24 text-amber-700 opacity-[0.18] dark:text-amber-300 dark:opacity-[0.14] sm:block" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t.dashboard.soilHealthScore}
            </span>
            <div className="shrink-0 rounded-xl bg-amber-500/15 p-2 text-[#D97706] dark:text-amber-300">
              <Activity className="h-4 w-4" />
            </div>
          </div>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center py-3">
            {latestCropPlan ? (
              <>
                <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {latestCropPlan.soilHealthScore}
                  <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                    {" "}
                    / 100
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {(["N", "P", "K"] as const).map((el) => (
                    <span
                      key={el}
                      className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300"
                    >
                      {el} ✓
                    </span>
                  ))}
                  <span className="truncate text-[11px] font-bold text-[#064E3B] dark:text-emerald-300">
                    • {latestCropPlan.recommendations[0]?.crop}
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
                  {t.dashboard.analyzeSoil}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {t.dashboard.analyzeSoilDesc}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {(["N", "P", "K"] as const).map((el) => (
                    <span
                      key={el}
                      className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300"
                    >
                      {el}
                    </span>
                  ))}
                  <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-[#1A2430] dark:text-slate-300">
                    {t.dashboard.pendingNpk}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="relative z-10 border-t border-emerald-950/10 pt-2.5 dark:border-white/10">
            <span className="inline-flex min-h-[34px] w-full items-center justify-center rounded-full bg-[#064E3B] px-3.5 py-1 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500">
              {t.dashboard.analyzeSoilCta}
            </span>
          </div>
        </div>

        {/* Card 2: Weather / 24h Rain Risk — Dynamic Atmospheric Sky Theme */}
        <div
          className={`agri-glass-interactive relative flex h-full min-w-0 flex-col justify-between overflow-hidden bg-gradient-to-br p-4 sm:p-5 ${
            (weather?.rainRiskPercent ?? 0) >= 45
              ? "from-sky-500/[0.10] via-indigo-500/[0.05] to-transparent dark:from-sky-500/[0.10] dark:via-indigo-500/[0.05] dark:to-transparent"
              : "from-amber-400/[0.09] via-sky-400/[0.04] to-transparent dark:from-amber-500/[0.08] dark:via-sky-500/[0.04] dark:to-transparent"
          }`}
        >
          <WeatherSkyWatermark
            className={`absolute -bottom-3 -right-3 hidden h-24 w-24 opacity-[0.18] dark:opacity-[0.14] sm:block ${
              (weather?.rainRiskPercent ?? 0) >= 45
                ? "text-sky-700 dark:text-sky-300"
                : "text-amber-700 dark:text-amber-300"
            }`}
          />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t.dashboard.rainRisk24h}
            </span>
            <div
              className={`shrink-0 rounded-xl p-2 ${
                (weather?.rainRiskPercent ?? 0) >= 45
                  ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                  : "bg-amber-500/15 text-[#D97706] dark:text-amber-300"
              }`}
            >
              <CloudRain className="h-4 w-4" />
            </div>
          </div>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center gap-2.5 py-2.5">
            {weatherLoading && !weather ? (
              <div className="space-y-2">
                <div className="shimmer-skeleton h-8 w-24 rounded-lg" />
                <div className="shimmer-skeleton h-8 w-full rounded-xl" />
                <div className="shimmer-skeleton h-7 w-full rounded-xl" />
              </div>
            ) : weather && rainTelemetry ? (
              <>
                {/* Primary Readout Row + Circular Rain Ring */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                        {weather.rainRiskPercent}%
                      </p>
                      <span className="rounded-full bg-sky-500/12 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                        {rainTelemetry.conditionBadge}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] font-bold text-[#B45309] dark:text-amber-300">
                      {t("dashboard.expectedRainMm", {
                        mm: rainTelemetry.expectedMm,
                      })}
                    </p>
                  </div>

                  <svg
                    viewBox="0 0 44 44"
                    className="h-11 w-11 shrink-0"
                    aria-hidden="true"
                  >
                    <circle
                      cx="22"
                      cy="22"
                      r="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      className="text-slate-900/10 dark:text-white/10"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={106.8}
                      strokeDashoffset={
                        106.8 -
                        (106.8 *
                          Math.min(100, Math.max(0, weather.rainRiskPercent))) /
                          100
                      }
                      transform="rotate(-90 22 22)"
                      className={
                        weather.rainRiskPercent >= 45
                          ? "text-sky-500 dark:text-sky-400"
                          : "text-emerald-500 dark:text-emerald-400"
                      }
                    />
                  </svg>
                </div>

                {/* Compact 8-Bar 24h Rain Histogram + Peak Rain Window */}
                <div className="rounded-xl border border-emerald-950/10 bg-white/75 px-2.5 py-2 dark:border-white/[0.12] dark:bg-[#1A2430]">
                  <div className="flex h-7 items-end gap-1">
                    {rainTelemetry.buckets.map((b, idx) => {
                      const barPct = Math.max(12, Math.min(100, b.prob));
                      const barColor =
                        b.prob >= 45
                          ? "bg-sky-500 dark:bg-sky-400"
                          : b.prob >= 25
                            ? "bg-amber-400 dark:bg-amber-300"
                            : "bg-emerald-500/55 dark:bg-emerald-400/55";
                      return (
                        <div
                          key={idx}
                          title={`${b.label}: ${b.prob}%`}
                          className="flex h-full flex-1 flex-col justify-end"
                        >
                          <div
                            style={{ height: `${barPct}%` }}
                            className={`w-full rounded-t-sm transition-[height] duration-300 ${barColor}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-1 truncate text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    {rainTelemetry.peakWindowLabel}
                  </p>
                </div>

                {/* Structured Telemetry Micro-Pills */}
                <div className="grid grid-cols-3 gap-1.5">
                  <span className="inline-flex min-w-0 items-center justify-center gap-1 rounded-xl border border-emerald-950/10 bg-white/80 px-1.5 py-1 text-[10px] font-bold text-slate-700 dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-200">
                    <Droplets className="h-3 w-3 shrink-0 text-sky-500" />
                    <span className="truncate">{weather.humidity}%</span>
                  </span>
                  <span
                    title={`${t.dashboard.gustsShort}: ${rainTelemetry.gustKmh} km/h`}
                    className="inline-flex min-w-0 items-center justify-center gap-1 rounded-xl border border-emerald-950/10 bg-white/80 px-1.5 py-1 text-[10px] font-bold text-slate-700 dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-200"
                  >
                    <Wind className="h-3 w-3 shrink-0 text-[#10B981]" />
                    <span className="truncate">
                      {weather.windKmh}/{rainTelemetry.gustKmh}
                    </span>
                  </span>
                  <span className="inline-flex min-w-0 items-center justify-center gap-1 rounded-xl border border-emerald-950/10 bg-white/80 px-1.5 py-1 text-[10px] font-bold text-slate-700 dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-200">
                    <ThermometerSun className="h-3 w-3 shrink-0 text-amber-500" />
                    <span className="truncate">
                      {t.dashboard.dewPointShort} {rainTelemetry.dewPoint}°
                    </span>
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="text-xl font-extrabold text-slate-400">—</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.dashboard.waitingWeather}
                </p>
              </>
            )}
          </div>

          <div className="relative z-10 border-t border-emerald-950/10 pt-2.5 dark:border-white/10">
            <span
              className={`inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                rainTelemetry?.statusKind === "high"
                  ? "bg-sky-500/15 text-sky-800 ring-1 ring-sky-500/25 dark:text-sky-200"
                  : rainTelemetry?.statusKind === "watch"
                    ? "bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/25 dark:text-amber-200"
                    : "bg-emerald-500/15 text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  rainTelemetry?.statusKind === "high"
                    ? "animate-pulse bg-sky-500"
                    : rainTelemetry?.statusKind === "watch"
                      ? "bg-amber-500"
                      : "bg-[#10B981]"
                }`}
              />
              {rainTelemetry?.statusKind === "high"
                ? t.dashboard.highRainAlert
                : rainTelemetry?.statusKind === "watch"
                  ? t.dashboard.watchWindow
                  : t.dashboard.clearSprayWindow}
            </span>
          </div>
        </div>

        {/* Card 3: Active Crop Stage — Lush Botanical Field Theme */}
        <ActiveCropStageCard />

        {/* Card 4: Top Mandi Prices — Golden Harvest Market Theme */}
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
          className="agri-glass-interactive relative flex h-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden bg-gradient-to-br from-amber-500/[0.09] via-yellow-500/[0.04] to-transparent p-4 text-left dark:from-amber-500/[0.08] dark:via-amber-400/[0.03] dark:to-transparent sm:p-5"
        >
          <MarketSparklineWatermark className="absolute -bottom-3 -right-3 hidden h-24 w-24 text-amber-700 opacity-[0.18] dark:text-amber-300 dark:opacity-[0.14] sm:block" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="truncate text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t.dashboard.topMarketPrice}
              </span>
              {!isIndiaLocation && (
                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800">
                  {t.dashboard.allIndiaTag}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <div
                role="group"
                aria-label="Mandi price unit"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center rounded-full border border-emerald-950/10 bg-white/80 p-0.5 text-[10px] font-extrabold dark:border-white/[0.15] dark:bg-[#1A2430]"
              >
                {(["qtl", "kg"] as const).map((unit) => {
                  const active = priceUnit === unit;
                  return (
                    <button
                      key={unit}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPriceUnit(unit);
                      }}
                      className={`rounded-full px-2 py-0.5 transition-colors ${
                        active
                          ? "bg-[#064E3B] text-white dark:bg-emerald-500"
                          : "text-slate-600 hover:text-[#064E3B] dark:text-slate-300"
                      }`}
                    >
                      {unit === "qtl"
                        ? t.market.perQuintalShort
                        : t.market.perKgShort}
                    </button>
                  );
                })}
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  mandiData?.source === "live"
                    ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25"
                    : "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25"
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
                {mandiData?.source === "live"
                  ? t.dashboard.liveTag
                  : t.dashboard.feedTag}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center py-3">
            {mandiLoading && !activeTicker ? (
              <div className="space-y-2">
                <div className="shimmer-skeleton h-8 w-28 rounded-lg" />
                <div className="shimmer-skeleton h-4 w-36 rounded-lg" />
              </div>
            ) : activeTicker ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTicker.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="truncate text-lg font-bold leading-tight text-slate-900 dark:text-white sm:text-xl">
                    {activeTicker.commodity}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <p className="text-2xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400 sm:text-3xl">
                      ₹
                      {priceUnit === "kg"
                        ? (activeTicker.modalPrice / 100).toFixed(2)
                        : activeTicker.modalPrice.toLocaleString("en-IN")}
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {" "}
                        /
                        {priceUnit === "kg"
                          ? t.market.perKgShort
                          : t.common.quintalShort}
                      </span>
                    </p>
                    {activeTrend && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          activeTrend.positive
                            ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                            : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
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
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
                      {activeTicker.market}
                      {activeTicker.state ? `, ${activeTicker.state}` : ""}
                    </p>
                    {/* Compact Market Trend Sparkline */}
                    <svg
                      viewBox="0 0 56 18"
                      className={`h-4 w-14 shrink-0 ${
                        activeTrend?.positive
                          ? "text-emerald-500 dark:text-emerald-400"
                          : "text-amber-500 dark:text-amber-400"
                      }`}
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d={
                          activeTrend?.positive
                            ? "M2 14 L13 11 L24 13 L35 7 L45 8 L54 3"
                            : "M2 6 L13 8 L24 7 L35 11 L45 10 L54 14"
                        }
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="54"
                        cy={activeTrend?.positive ? 3 : 14}
                        r="2.2"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                </motion.div>
              </AnimatePresence>
            ) : (
              <>
                <p className="text-xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                  {t.dashboard.viewMandiPrices}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.dashboard.viewMandiDesc}
                </p>
              </>
            )}
          </div>

          <div className="relative z-10 border-t border-emerald-950/10 pt-2.5 dark:border-white/10">
            {tickerItems.length > 1 ? (
              <div className="flex min-h-[34px] items-center justify-between gap-2">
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
                          : "w-1.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-950/10 bg-white/75 text-slate-600 transition hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/15 dark:bg-slate-900/65 dark:text-slate-300 dark:hover:bg-slate-800"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-950/10 bg-white/75 text-slate-600 transition hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/15 dark:bg-slate-900/65 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <span className="inline-flex min-h-[34px] w-full items-center justify-center rounded-full border border-amber-500/25 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                {t.dashboard.viewMandiPrices} →
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Smart Suggestions Card with 4 Tabs */}
      <SmartSuggestionsCard />

      <BotanicalDivider label={t.dashboard.fieldAdvisories} />

      {/* Expanded Actionable Spray & Field Window */}
      <div className="content-auto-section">
        <SprayFieldWindow />
      </div>

      {/* 7-Day Live Weather & Spray Suitability */}
      <div className="content-auto-section">
        <WeatherForecastChart />
      </div>

      {/* Pest & Disease Risk Radar + Smart Daily Field Checklist */}
      <div className="content-auto-section">
        <PestRadarAndTasks />
      </div>

      <BotanicalDivider label={t.dashboard.quickActionsDivider} />

      {/* Quick Actions Grid */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
          {t.dashboard.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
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
                className="agri-glass-interactive group flex flex-col justify-between p-5 text-left"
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

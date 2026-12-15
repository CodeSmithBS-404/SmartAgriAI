"use client";

import React, { memo, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudRain,
  Droplets,
  Gauge,
  Leaf,
  Sprout,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { WeatherHourlySlot } from "@/lib/types";

function formatTemplate(
  template: string,
  vars: Record<string, string | number>,
): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template,
  );
}

function formatSlotWindow(
  timeIso: string,
  hourOffset: number,
  speechLang: string,
  nowLabel: string,
): string {
  if (hourOffset === 0) return nowLabel;
  try {
    const start = new Date(timeIso);
    if (Number.isNaN(start.getTime())) return `+${hourOffset}h`;
    const end = new Date(start.getTime() + 3 * 3600000);
    const fmt = (d: Date) =>
      d.toLocaleTimeString(speechLang, { hour: "numeric" });
    return `${fmt(start)}–${fmt(end)}`;
  } catch {
    return `+${hourOffset}h`;
  }
}

export const SprayFieldWindow = memo(function SprayFieldWindow() {
  const { weather, weatherLoading, language, t } = useApp();
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  const scrollTimeline = (dir: "left" | "right") => {
    const el = timelineRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === "left" ? -260 : 260,
      behavior: "smooth",
    });
  };

  const slots24h: WeatherHourlySlot[] = useMemo(() => {
    if (!weather) return [];
    if (weather.hourly48h && weather.hourly48h.length > 0) {
      return weather.hourly48h.slice(0, 8);
    }
    const baseTemp = weather.currentTemp;
    const baseHum = weather.humidity;
    const baseWind = weather.windKmh;
    const baseRain = weather.rainRiskPercent;
    const dew = Math.round(baseTemp - (100 - baseHum) / 5);
    return Array.from({ length: 8 }, (_, idx) => {
      const hourOffset = idx * 3;
      const suitability: WeatherHourlySlot["spraySuitability"] =
        baseWind > 15 || baseRain >= 35
          ? "Avoid"
          : baseWind >= 11 || baseRain >= 20
            ? "Caution"
            : "Good";
      return {
        timeIso: new Date(Date.now() + hourOffset * 3600000).toISOString(),
        hourOffset,
        temp: baseTemp,
        humidity: baseHum,
        dewPoint: dew,
        rainProb: baseRain,
        windKmh: baseWind,
        windGustKmh: Math.round(baseWind * 1.4),
        spraySuitability: suitability,
      };
    });
  }, [weather]);

  const safeSelectedIdx =
    slots24h.length > 0 ? Math.min(selectedSlotIdx, slots24h.length - 1) : 0;
  const activeSlot = slots24h[safeSelectedIdx] ?? null;

  const nextBestWindow = useMemo(() => {
    const pool = weather?.hourly48h ?? slots24h;
    if (!pool || pool.length === 0) return null;
    const optimalSlot = pool.find((s) => s.spraySuitability === "Good");
    if (!optimalSlot) return null;
    try {
      const dt = new Date(optimalSlot.timeIso);
      const dayLabel = dt.toLocaleDateString(undefined, { weekday: "short" });
      const startHour = dt.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      });
      const endDt = new Date(dt.getTime() + 3 * 3600000);
      const endHour = endDt.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      });
      return `${dayLabel} ${startHour} – ${endHour}`;
    } catch {
      return `+${optimalSlot.hourOffset}h`;
    }
  }, [weather?.hourly48h, slots24h]);

  if (weatherLoading && !weather) {
    return (
      <section className="agri-glass-card relative overflow-hidden p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="shimmer-skeleton h-5 w-48 rounded-lg" />
            <div className="shimmer-skeleton h-3.5 w-64 rounded-lg" />
          </div>
          <div className="shimmer-skeleton h-7 w-28 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="shimmer-skeleton h-36 rounded-2xl" />
          ))}
        </div>
        <div className="shimmer-skeleton mt-4 h-16 w-full rounded-2xl" />
      </section>
    );
  }

  if (!weather) {
    return (
      <section className="agri-glass-card relative overflow-hidden p-5 sm:p-6">
        <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          {t.sprayWindow.title}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {t.dashboard.syncWeatherPrompt}
        </p>
      </section>
    );
  }

  const wind = weather.windKmh;
  const gust = weather.windGustKmh ?? Math.round(wind * 1.4);
  const rain = weather.rainRiskPercent;
  const hum = weather.humidity;
  const temp = weather.currentTemp;
  const et0 = Number((weather.et0Mm ?? (temp >= 32 ? 5.2 : 3.6)).toFixed(1));
  const dewPoint =
    weather.dewPoint ?? Math.round(temp - (100 - hum) / 5);

  const sprayVerdict: "Optimal" | "Caution" | "Avoid" =
    wind > 15 || rain >= 35
      ? "Avoid"
      : wind >= 11 || rain >= 20
        ? "Caution"
        : "Optimal";

  const sprayBadgeStyle =
    sprayVerdict === "Optimal"
      ? "bg-emerald-500/15 text-[#064E3B] ring-1 ring-emerald-500/30 dark:text-emerald-300"
      : sprayVerdict === "Caution"
        ? "bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/30 dark:text-amber-300"
        : "bg-rose-500/15 text-rose-800 ring-1 ring-rose-500/30 dark:text-rose-300";

  const sprayVerdictText =
    sprayVerdict === "Optimal"
      ? t.dashboard.optimalLabel
      : sprayVerdict === "Caution"
        ? t.dashboard.cautionSprayWindow
        : t.dashboard.avoidSprayWindow;

  const irrigationDirective: "pause" | "light" | "irrigate" =
    rain >= 50 ? "pause" : temp >= 32 || hum <= 42 || et0 >= 4.8 ? "irrigate" : "light";

  const driftState: "low" | "high" | "evap" =
    gust > 22 || wind > 15 ? "high" : hum < 40 ? "evap" : "low";

  const runoffRisk = rain >= 45;

  return (
    <section className="agri-glass-card relative overflow-hidden p-5 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-lg">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300">
              <Wind className="h-4 w-4" />
            </span>
            <span className="break-words">{t.sprayWindow.title}</span>
          </h2>
          <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            {t.sprayWindow.subtitle}
          </p>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-950/12 bg-white/85 px-3 py-1 text-xs font-bold text-slate-700 dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-200">
            <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="text-slate-600 dark:text-slate-300">
              {t.sprayWindow.nextBestWindow}:
            </span>
            <span className="truncate text-[#064E3B] dark:text-emerald-300">
              {nextBestWindow ?? t.sprayWindow.noWindow48h}
            </span>
          </span>
        </div>
      </div>

      {/* 4 Compact Advisory Cards (2x2 on mobile, 4-col on xl) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {/* 1. Pesticide / Foliar Spray */}
        <div
          className={`flex flex-col justify-between rounded-2xl border p-3 transition-colors sm:p-4 ${
            sprayVerdict === "Avoid"
              ? "border-rose-200/80 bg-rose-50/70 dark:border-rose-500/25 dark:bg-rose-950/35"
              : sprayVerdict === "Caution"
                ? "border-amber-200/80 bg-amber-50/70 dark:border-amber-500/25 dark:bg-amber-950/35"
                : "border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-950/35"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <Leaf className="h-3.5 w-3.5 shrink-0 text-[#064E3B] dark:text-emerald-300 sm:h-4 sm:w-4" />
                <p className="text-[10px] font-extrabold uppercase leading-tight tracking-wider text-slate-700 dark:text-slate-200 sm:text-xs">
                  {t.sprayWindow.pesticideTitle}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${sprayBadgeStyle}`}
              >
                {sprayVerdictText}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {sprayVerdict === "Avoid"
                ? wind > 15
                  ? formatTemplate(t.dashboard.sprayWindDesc, { wind })
                  : formatTemplate(t.dashboard.sprayRainDesc, { rain })
                : sprayVerdict === "Caution"
                  ? t.sprayWindow.selectedSlotTipCaution
                  : formatTemplate(t.dashboard.spraySafeDesc, {
                      wind,
                      rain,
                    })}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-2 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300">
            <span>{wind} km/h</span>
            <span>{rain}% rain</span>
          </div>
        </div>

        {/* 2. Irrigation & Water Balance */}
        <div className="flex flex-col justify-between rounded-2xl border border-sky-200/80 bg-sky-50/70 p-3 dark:border-sky-500/25 dark:bg-sky-950/35 sm:p-4">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <Droplets className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400 sm:h-4 sm:w-4" />
                <p className="text-[10px] font-extrabold uppercase leading-tight tracking-wider text-slate-700 dark:text-slate-200 sm:text-xs">
                  {t.sprayWindow.irrigationTitle}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  irrigationDirective === "pause"
                    ? "bg-sky-500/15 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200"
                    : irrigationDirective === "irrigate"
                      ? "bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/30 dark:text-amber-200"
                      : "bg-emerald-500/15 text-[#064E3B] ring-1 ring-emerald-500/30 dark:text-emerald-200"
                }`}
              >
                {irrigationDirective === "pause"
                  ? t.sprayWindow.pauseIrrigation
                  : irrigationDirective === "irrigate"
                    ? t.sprayWindow.irrigateRecommended
                    : t.sprayWindow.lightIrrigation}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {irrigationDirective === "pause"
                ? formatTemplate(t.sprayWindow.irrigationPauseDesc, {
                    rain,
                    et0,
                  })
                : irrigationDirective === "irrigate"
                  ? formatTemplate(t.sprayWindow.irrigationIrrigateDesc, {
                      et0,
                      temp,
                    })
                  : formatTemplate(t.sprayWindow.irrigationLightDesc, {
                      et0,
                    })}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-2 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300">
            <span>
              {t.sprayWindow.et0Label}: {et0} mm/d
            </span>
            <span>{rain}% rain</span>
          </div>
        </div>

        {/* 3. Wind Drift & Evaporation (Delta-T) */}
        <div className="flex flex-col justify-between rounded-2xl border border-teal-200/80 bg-teal-50/65 p-3 dark:border-teal-500/25 dark:bg-teal-950/35 sm:p-4">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <Gauge className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400 sm:h-4 sm:w-4" />
                <p className="text-[10px] font-extrabold uppercase leading-tight tracking-wider text-slate-700 dark:text-slate-200 sm:text-xs">
                  {t.sprayWindow.windDriftTitle}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  driftState === "low"
                    ? "bg-emerald-500/15 text-[#064E3B] ring-1 ring-emerald-500/30 dark:text-emerald-200"
                    : driftState === "high"
                      ? "bg-rose-500/15 text-rose-800 ring-1 ring-rose-500/30 dark:text-rose-200"
                      : "bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/30 dark:text-amber-200"
                }`}
              >
                {driftState === "low"
                  ? t.sprayWindow.lowDrift
                  : driftState === "high"
                    ? t.sprayWindow.highDriftRisk
                    : t.sprayWindow.fastEvap}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {driftState === "high"
                ? formatTemplate(t.sprayWindow.windDriftHighDesc, { gust })
                : driftState === "evap"
                  ? formatTemplate(t.sprayWindow.windDriftEvapDesc, {
                      humidity: hum,
                    })
                  : formatTemplate(t.sprayWindow.windDriftSafeDesc, {
                      wind,
                      gust,
                      humidity: hum,
                    })}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-2 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300">
            <span>
              {t.sprayWindow.gustsLabel}: {gust} km/h
            </span>
            <span>
              {t.sprayWindow.dewPointLabel}: {dewPoint}°C
            </span>
          </div>
        </div>

        {/* 4. Fertilizer & Field Access */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3 dark:border-amber-500/25 dark:bg-amber-950/30 sm:p-4">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <Sprout className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400 sm:h-4 sm:w-4" />
                <p className="text-[10px] font-extrabold uppercase leading-tight tracking-wider text-slate-700 dark:text-slate-200 sm:text-xs">
                  {t.sprayWindow.fertilizerTitle}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  runoffRisk
                    ? "bg-rose-500/15 text-rose-800 ring-1 ring-rose-500/30 dark:text-rose-200"
                    : "bg-emerald-500/15 text-[#064E3B] ring-1 ring-emerald-500/30 dark:text-emerald-200"
                }`}
              >
                {runoffRisk
                  ? t.sprayWindow.runoffRisk
                  : t.sprayWindow.safeAccess}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {runoffRisk
                ? t.sprayWindow.runoffRiskDesc
                : t.sprayWindow.safeFieldDesc}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-2 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300">
            <span>{temp}°C</span>
            <span>{hum}% RH</span>
          </div>
        </div>
      </div>

      {/* Spacious Frosted Inner Frame (Level 2) for 24-Hour Spray Timeline */}
      {slots24h.length > 0 && (
        <div className="glass-panel mt-4 p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t.sprayWindow.timelineTitle}
              </span>
              <div className="flex items-center gap-2.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {t.dashboard.optimalLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  {t.dashboard.cautionSprayWindow}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  {t.dashboard.avoidSprayWindow}
                </span>
              </div>
            </div>

            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                aria-label="Scroll spray timeline left"
                onClick={() => scrollTimeline("left")}
                className="glass-pill inline-flex h-7 w-7 items-center justify-center text-slate-700 hover:text-[#064E3B] dark:text-slate-200 dark:hover:text-emerald-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Scroll spray timeline right"
                onClick={() => scrollTimeline("right")}
                className="glass-pill inline-flex h-7 w-7 items-center justify-center text-slate-700 hover:text-[#064E3B] dark:text-slate-200 dark:hover:text-emerald-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={timelineRef}
            className="agri-thin-scrollbar horizontal-scroll-fade flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth px-3 py-2"
          >
            {slots24h.map((slot, idx) => {
              const isSelected = idx === safeSelectedIdx;
              const statusBadge =
                slot.spraySuitability === "Good"
                  ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/30 dark:text-emerald-300"
                  : slot.spraySuitability === "Caution"
                    ? "bg-amber-500/15 text-[#D97706] ring-amber-500/30 dark:text-amber-300"
                    : "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300";
              const statusLabel =
                slot.spraySuitability === "Good"
                  ? t.dashboard.optimalLabel
                  : slot.spraySuitability === "Caution"
                    ? t.dashboard.cautionSprayWindow
                    : t.dashboard.avoidSprayWindow;
              const SlotWeatherIcon =
                slot.rainProb >= 40
                  ? CloudRain
                  : slot.rainProb >= 20
                    ? Cloud
                    : Sun;
              const iconColor =
                slot.rainProb >= 40
                  ? "text-sky-600 dark:text-sky-300"
                  : slot.rainProb >= 20
                    ? "text-slate-500 dark:text-slate-300"
                    : "text-amber-500 dark:text-amber-300";

              return (
                <button
                  key={`${slot.timeIso}-${idx}`}
                  type="button"
                  onClick={() => setSelectedSlotIdx(idx)}
                  className={`flex min-h-[144px] w-[156px] shrink-0 snap-start flex-col justify-between rounded-2xl border p-3.5 text-left transition-[transform,colors,border-color] duration-200 ease-out sm:w-[172px] ${
                    isSelected
                      ? "border-emerald-400 bg-emerald-500/15 shadow-[inset_0_0_0_1.5px_rgba(52,211,153,0.65)] dark:bg-emerald-500/20"
                      : "border-emerald-950/10 bg-white/90 hover:-translate-y-0.5 hover:border-emerald-400/50 dark:border-white/[0.14] dark:bg-[#111820] dark:hover:border-emerald-400/40"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-50">
                      {formatSlotWindow(
                        slot.timeIso,
                        idx === 0 ? 0 : slot.hourOffset,
                        LANGUAGE_LABELS[language].speechLang,
                        t.sprayWindow.nowLabel,
                      )}
                    </span>
                    <SlotWeatherIcon className={`h-4 w-4 shrink-0 ${iconColor}`} />
                  </div>

                  <div className="mt-1.5">
                    <p className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                      {slot.temp}°C
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-500/10 px-2 py-0.5 text-sky-700 dark:text-sky-300">
                        <Droplets className="h-3 w-3" />
                        {slot.rainProb}%
                      </span>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                        <Wind className="h-3 w-3" />
                        {slot.windKmh} km/h
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {slot.humidity}% RH
                      </span>
                    </div>
                  </div>

                  <span
                    className={`mt-2 inline-flex w-full items-center justify-center rounded-full px-2 py-1 text-[10px] font-extrabold ring-1 ${statusBadge}`}
                  >
                    {statusLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Separated Selected Slot Telemetry Summary Panel */}
          {activeSlot && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-emerald-950/10 bg-white/90 p-3.5 text-xs dark:border-white/[0.14] dark:bg-[#111820]">
              <div className="flex flex-wrap items-center gap-3 font-bold text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <Thermometer className="h-3.5 w-3.5 text-amber-500" />
                  {activeSlot.temp}°C
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wind className="h-3.5 w-3.5 text-emerald-500" />
                  {activeSlot.windKmh} km/h
                </span>
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-sky-500" />
                  {activeSlot.humidity}% RH • {activeSlot.rainProb}%
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {activeSlot.spraySuitability === "Good"
                  ? t.sprayWindow.selectedSlotTipOptimal
                  : activeSlot.spraySuitability === "Caution"
                    ? t.sprayWindow.selectedSlotTipCaution
                    : t.sprayWindow.selectedSlotTipAvoid}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
});

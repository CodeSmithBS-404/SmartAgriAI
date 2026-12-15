"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  CloudRain,
  Droplets,
  Loader2,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  ThermometerSun,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { WheatStalkFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import { getTargetLanguageLabel } from "@/lib/language";
import type {
  CropAdvisorResult,
  CropSeason,
  SoilAdvisorInput,
  SoilType,
} from "@/lib/types";
import { SoilAndCropResults } from "./SoilAndCropResults";

const DosageCalculatorCard = dynamic(
  () =>
    import("@/components/DosageCalculatorCard").then(
      (m) => m.DosageCalculatorCard
    ),
  {
    ssr: false,
    loading: () => (
      <div className="agri-glass-card space-y-3 p-5">
        <div className="shimmer-skeleton h-6 w-1/3 rounded-lg" />
        <div className="shimmer-skeleton h-28 w-full rounded-2xl" />
      </div>
    ),
  }
);

const SOIL_TYPES: SoilType[] = [
  "Alluvial Loam",
  "Clay Loam",
  "Sandy Loam",
  "Black Cotton",
  "Red Laterite",
];

const SEASONS: CropSeason[] = ["Kharif", "Rabi", "Zaid"];

const SOIL_INPUT_PRESETS: {
  id: string;
  values: SoilAdvisorInput;
}[] = [
  {
    id: "alluvial-loam",
    values: {
      nitrogen: 92,
      phosphorus: 48,
      potassium: 52,
      ph: 6.8,
      rainfall: 145,
      temperature: 24,
      soilType: "Alluvial Loam",
      season: "Rabi",
    },
  },
  {
    id: "acidic-clay",
    values: {
      nitrogen: 68,
      phosphorus: 24,
      potassium: 45,
      ph: 5.2,
      rainfall: 240,
      temperature: 29,
      soilType: "Clay Loam",
      season: "Kharif",
    },
  },
  {
    id: "low-n-sandy",
    values: {
      nitrogen: 32,
      phosphorus: 30,
      potassium: 26,
      ph: 7.6,
      rainfall: 75,
      temperature: 32,
      soilType: "Sandy Loam",
      season: "Zaid",
    },
  },
];

function getNutrientLevel(
  val: number,
  optimalMin: number,
  optimalMax: number
): "low" | "optimal" | "high" {
  if (val < optimalMin) return "low";
  if (val > optimalMax) return "high";
  return "optimal";
}

export function CropAdvisorView() {
  const {
    t,
    language,
    location,
    weather,
    latestCropPlan,
    setLatestCropPlan,
    showError,
  } = useApp();

  const regionLabel = [
    location.city,
    location.state,
    location.country && location.country.toUpperCase() !== "IN"
      ? location.country
      : "",
  ]
    .filter(Boolean)
    .join(", ");

  const [input, setInput] = useState<SoilAdvisorInput>(() => {
    if (latestCropPlan?.input) return latestCropPlan.input;
    const base = SOIL_INPUT_PRESETS[0].values;
    return {
      ...base,
      temperature: weather ? Math.round(weather.currentTemp) : base.temperature,
      rainfall:
        weather?.rainRiskPercent !== undefined
          ? Math.max(40, Math.min(320, Math.round(weather.rainRiskPercent * 2.4 + 40)))
          : base.rainfall,
    };
  });
  const [activePresetId, setActivePresetId] = useState<string>(
    latestCropPlan ? "" : SOIL_INPUT_PRESETS[0].id
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runAdvisor = async (targetInput: SoilAdvisorInput) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/crop-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: targetInput,
          language: getTargetLanguageLabel(language),
          locationName: regionLabel || "India",
        }),
      });

      const data = (await res.json()) as CropAdvisorResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate crop advice.");
      }

      setLatestCropPlan(data);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to reach Gemini Crop Advisor.";
      setErrorMsg(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = SOIL_INPUT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setInput(preset.values);
  };

  const updateField = <K extends keyof SoilAdvisorInput>(
    key: K,
    val: SoilAdvisorInput[K]
  ) => {
    setActivePresetId("");
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const syncLiveClimate = () => {
    if (!weather) return;
    setActivePresetId("");
    setInput((prev) => ({
      ...prev,
      temperature: Math.max(10, Math.min(45, Math.round(weather.currentTemp))),
      rainfall: Math.max(
        20,
        Math.min(350, Math.round(weather.rainRiskPercent * 2.4 + 40))
      ),
    }));
  };

  const npkSliders = useMemo(
    () => [
      {
        key: "nitrogen" as const,
        label: t.advisor.nitrogen,
        min: 0,
        max: 150,
        step: 1,
        unit: "kg/ha",
        optMin: 60,
        optMax: 110,
      },
      {
        key: "phosphorus" as const,
        label: t.advisor.phosphorus,
        min: 0,
        max: 120,
        step: 1,
        unit: "kg/ha",
        optMin: 35,
        optMax: 75,
      },
      {
        key: "potassium" as const,
        label: t.advisor.potassium,
        min: 0,
        max: 120,
        step: 1,
        unit: "kg/ha",
        optMin: 35,
        optMax: 80,
      },
    ],
    [t.advisor.nitrogen, t.advisor.phosphorus, t.advisor.potassium]
  );

  const phPercent = Math.max(0, Math.min(100, ((input.ph - 4.0) / 5.0) * 100));
  const phZone =
    input.ph < 6.2 ? "acidic" : input.ph > 7.5 ? "alkaline" : "neutral";
  const phZoneLabel =
    phZone === "acidic"
      ? t.advisor.phZoneAcidic
      : phZone === "alkaline"
        ? t.advisor.phZoneAlkaline
        : t.advisor.phZoneNeutral;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <BackButton />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 sm:text-2xl">
            {t.advisor.title}
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
            {t.advisor.subtitle}
          </p>
        </div>
        {regionLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-[#064E3B] dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              {t.advisor.regionPrefix} {regionLabel}
            </span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Studio Panel (lg:col-span-5) */}
        <div className="agri-glass-card space-y-5 p-4 sm:p-5 lg:col-span-5">
          {/* Quick Soil Presets */}
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {t.advisor.presetsLabel}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SOIL_INPUT_PRESETS.map((preset) => {
                const presetLabel =
                  preset.id === "alluvial-loam"
                    ? t.advisor.presetAlluvial
                    : preset.id === "acidic-clay"
                      ? t.advisor.presetAcidic
                      : t.advisor.presetLowN;
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "border-emerald-600 bg-gradient-to-r from-[#064E3B] to-teal-700 text-white dark:border-emerald-500 dark:from-emerald-600 dark:to-teal-600"
                        : "border-emerald-950/12 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {presetLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* N-P-K Range Sliders + Synced Numeric Inputs */}
          <div className="space-y-4 border-t border-emerald-950/10 pt-4 dark:border-white/[0.10]">
            {npkSliders.map((s) => {
              const val = input[s.key];
              const level = getNutrientLevel(val, s.optMin, s.optMax);
              const levelLabel =
                level === "low"
                  ? t.advisor.levelLow
                  : level === "high"
                    ? t.advisor.levelHigh
                    : t.advisor.levelOptimal;
              const badgeCls =
                level === "low"
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  : level === "high"
                    ? "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                    : "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300";

              return (
                <div key={s.key} className="glass-panel p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`slider-${s.key}`}
                        className="text-xs font-bold text-slate-800 dark:text-slate-200"
                      >
                        {s.label}
                      </label>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badgeCls}`}
                      >
                        {levelLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        aria-label={`${s.label} value`}
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={val}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          if (Number.isFinite(n)) {
                            updateField(
                              s.key,
                              Math.max(s.min, Math.min(s.max, n))
                            );
                          }
                        }}
                        className="w-16 rounded-lg border border-emerald-950/15 bg-white px-2 py-1 text-right text-xs font-extrabold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#111820] dark:text-slate-50"
                      />
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {s.unit}
                      </span>
                    </div>
                  </div>
                  <input
                    id={`slider-${s.key}`}
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={val}
                    onChange={(e) => updateField(s.key, Number(e.target.value))}
                    className="agri-slider mt-2.5 h-2 w-full cursor-pointer rounded-lg bg-slate-200 dark:bg-slate-700"
                  />
                </div>
              );
            })}

            {/* Interactive Soil pH Spectrum Bar (4.0 - 9.0) */}
            <div className="glass-panel p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="slider-ph"
                    className="text-xs font-bold text-slate-800 dark:text-slate-200"
                  >
                    {t.advisor.ph}
                  </label>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      phZone === "acidic"
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : phZone === "alkaline"
                          ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                          : "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                    }`}
                  >
                    {phZoneLabel}
                  </span>
                </div>

                <input
                  type="number"
                  aria-label={t.advisor.ph}
                  min={4.0}
                  max={9.0}
                  step={0.1}
                  value={input.ph}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) {
                      updateField("ph", Math.max(4.0, Math.min(9.0, n)));
                    }
                  }}
                  className="w-16 rounded-lg border border-emerald-950/15 bg-white px-2 py-1 text-right text-xs font-extrabold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#111820] dark:text-slate-50"
                />
              </div>

              {/* pH Visual Spectrum Track */}
              <div className="relative mt-3 h-3 w-full rounded-full bg-gradient-to-r from-rose-500 via-emerald-500 to-indigo-500 shadow-inner">
                <span
                  style={{ left: `calc(${phPercent}% - 8px)` }}
                  className="absolute -top-1 h-5 w-4 rounded-full border-2 border-white bg-slate-900 shadow-md transition-[left] duration-150 dark:border-slate-900 dark:bg-white"
                />
              </div>
              <div className="mt-1 flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400">
                <span>4.0 ({t.advisor.phZoneAcidic})</span>
                <span>7.0 ({t.advisor.phZoneNeutral})</span>
                <span>9.0 ({t.advisor.phZoneAlkaline})</span>
              </div>

              <input
                id="slider-ph"
                type="range"
                min={4.0}
                max={9.0}
                step={0.1}
                value={input.ph}
                onChange={(e) => updateField("ph", Number(e.target.value))}
                className="agri-slider mt-2 h-2 w-full cursor-pointer rounded-lg bg-slate-200 dark:bg-slate-700"
              />
            </div>
          </div>

          {/* Soil Type & Growing Season Pill Chips */}
          <div className="space-y-4 border-t border-emerald-950/10 pt-4 dark:border-white/[0.10]">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {t.advisor.soilType}
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SOIL_TYPES.map((st) => {
                  const soilLabel =
                    st === "Alluvial Loam"
                      ? t.advisor.soilAlluvial
                      : st === "Clay Loam"
                        ? t.advisor.soilClay
                        : st === "Sandy Loam"
                          ? t.advisor.soilSandy
                          : st === "Black Cotton"
                            ? t.advisor.soilBlack
                            : t.advisor.soilRed;
                  const active = input.soilType === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateField("soilType", st)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? "border-emerald-600 bg-[#064E3B] text-white dark:border-emerald-500 dark:bg-emerald-600"
                          : "border-emerald-950/12 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10"
                      }`}
                    >
                      {soilLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {t.advisor.season}
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {SEASONS.map((season) => {
                  const seasonLabel =
                    season === "Kharif"
                      ? t.advisor.seasonKharif
                      : season === "Rabi"
                        ? t.advisor.seasonRabi
                        : t.advisor.seasonZaid;
                  const active = input.season === season;
                  return (
                    <button
                      key={season}
                      type="button"
                      onClick={() => updateField("season", season)}
                      className={`min-h-[38px] rounded-xl border py-2 text-xs font-bold transition-colors ${
                        active
                          ? "border-emerald-600 bg-gradient-to-r from-[#064E3B] to-teal-700 text-white dark:border-emerald-500 dark:from-emerald-600 dark:to-teal-600"
                          : "border-emerald-950/12 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10"
                      }`}
                    >
                      {seasonLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Synced Live Climate Mini-Strip + Manual Rainfall & Temperature Tweaks */}
          <div className="glass-panel space-y-3 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-200">
                <ThermometerSun className="h-4 w-4 text-amber-500" />
                {t.advisor.syncedClimateTitle}
              </span>
              {weather && (
                <button
                  type="button"
                  onClick={syncLiveClimate}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-[#064E3B] hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <RefreshCw className="h-2.5 w-2.5" />
                  {t.common.sync}
                </button>
              )}
            </div>

            {weather && (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/80 p-2 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {t.advisor.temperature}
                  </p>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-slate-50">
                    {Math.round(weather.currentTemp)}°C
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 p-2 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {t.advisor.humidityLabel}
                  </p>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-slate-50">
                    {Math.round(weather.humidity)}%
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 p-2 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {t.dashboard.rainRisk24h}
                  </p>
                  <p className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                    {Math.round(weather.rainRiskPercent)}%
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                    <CloudRain className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    {t.advisor.rainfall}
                  </span>
                  <span className="text-slate-900 dark:text-slate-50">
                    {input.rainfall} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={350}
                  step={5}
                  value={input.rainfall}
                  onChange={(e) =>
                    updateField("rainfall", Number(e.target.value))
                  }
                  className="agri-slider mt-1.5 h-2 w-full cursor-pointer rounded-lg bg-slate-200 dark:bg-slate-700"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                    <Droplets className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    {t.advisor.temperature}
                  </span>
                  <span className="text-slate-900 dark:text-slate-50">
                    {input.temperature} °C
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={45}
                  step={1}
                  value={input.temperature}
                  onChange={(e) =>
                    updateField("temperature", Number(e.target.value))
                  }
                  className="agri-slider mt-1.5 h-2 w-full cursor-pointer rounded-lg bg-slate-200 dark:bg-slate-700"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAdvisor(input)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d] disabled:opacity-50 dark:bg-emerald-600"
              >
                <RefreshCw className="h-3 w-3" />
                {t.common.retry}
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void runAdvisor(input)}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 px-5 py-3 text-sm font-bold text-white shadow-md transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 dark:from-emerald-600 dark:to-teal-600"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <SlidersHorizontal className="h-4 w-4" />
            )}
            <span>{loading ? t.advisor.generating : t.advisor.generateBtn}</span>
          </button>
        </div>

        {/* Right Results Studio Panel (lg:col-span-7) */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="agri-glass-card space-y-4 p-6">
              <div className="shimmer-skeleton h-20 w-full rounded-2xl" />
              <div className="shimmer-skeleton h-52 w-full rounded-2xl" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="shimmer-skeleton h-48 rounded-2xl" />
                <div className="shimmer-skeleton h-48 rounded-2xl" />
                <div className="shimmer-skeleton h-48 rounded-2xl" />
              </div>
            </div>
          ) : latestCropPlan ? (
            <SoilAndCropResults
              result={latestCropPlan}
              onTranslated={(translated) => setLatestCropPlan(translated)}
            />
          ) : (
            <div className="agri-glass-card relative flex h-full min-h-[420px] flex-col items-center justify-center overflow-hidden border-dashed border-emerald-900/20 p-8 text-center dark:border-white/15">
              <WheatStalkFlourish className="absolute -bottom-3 -right-3 h-32 w-28 text-amber-600 opacity-12 dark:text-amber-400 dark:opacity-10" />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300">
                <SlidersHorizontal className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-slate-50">
                {t.advisor.emptyTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {t("advisor.emptyDesc", { btn: t.advisor.generateBtn })}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Indian Land-Unit & Fertilizer / Seed Dosage Calculator */}
      <DosageCalculatorCard />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Loader2,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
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
  label: string;
  values: SoilAdvisorInput;
}[] = [
  {
    id: "alluvial-loam",
    label: "Alluvial Loam",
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
    label: "Acidic Clay",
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
    label: "Low-Nitrogen Sandy",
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

export function CropAdvisorView() {
  const {
    t,
    language,
    location,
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

  const [input, setInput] = useState<SoilAdvisorInput>(
    () => latestCropPlan?.input ?? SOIL_INPUT_PRESETS[0].values
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    SOIL_INPUT_PRESETS[0].id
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

  const updateSlider = <K extends keyof SoilAdvisorInput>(
    key: K,
    val: SoilAdvisorInput[K]
  ) => {
    setActivePresetId("");
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6">
      <BackButton />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1B4332] dark:text-emerald-300">
            {t.advisor.title}
          </h1>
          <p className="mt-1 text-sm text-[#546B5C] dark:text-slate-400">
            {t.advisor.subtitle}
          </p>
        </div>
        {regionLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            {t.advisor.regionPrefix} {regionLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A] lg:col-span-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1B4332] dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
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
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      activePresetId === preset.id
                        ? "border-[#1B4332] bg-[#1B4332] text-white dark:border-emerald-600 dark:bg-emerald-600"
                        : "border-[#D4DFCC] bg-[#FAFDF8] text-[#1B4332] hover:bg-[#EDF3E8] dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {presetLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 border-t border-[#EBF1E6] pt-4 dark:border-slate-800">
            {[
              {
                key: "nitrogen" as const,
                label: t.advisor.nitrogen,
                min: 0,
                max: 150,
                step: 1,
                unit: "kg/ha",
              },
              {
                key: "phosphorus" as const,
                label: t.advisor.phosphorus,
                min: 0,
                max: 120,
                step: 1,
                unit: "kg/ha",
              },
              {
                key: "potassium" as const,
                label: t.advisor.potassium,
                min: 0,
                max: 120,
                step: 1,
                unit: "kg/ha",
              },
              {
                key: "ph" as const,
                label: t.advisor.ph,
                min: 4.0,
                max: 9.0,
                step: 0.1,
                unit: "pH",
              },
              {
                key: "rainfall" as const,
                label: t.advisor.rainfall,
                min: 20,
                max: 350,
                step: 5,
                unit: "mm",
              },
              {
                key: "temperature" as const,
                label: t.advisor.temperature,
                min: 10,
                max: 45,
                step: 1,
                unit: "°C",
              },
            ].map((s) => (
              <div key={s.key}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <label htmlFor={`slider-${s.key}`} className="text-[#425A4A] dark:text-slate-300">
                    {s.label}
                  </label>
                  <span className="rounded-md bg-[#F1F6EE] px-2 py-0.5 font-bold text-[#1B4332] dark:bg-slate-800 dark:text-emerald-300">
                    {input[s.key]} {s.unit}
                  </span>
                </div>
                <input
                  id={`slider-${s.key}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={input[s.key]}
                  onChange={(e) => updateSlider(s.key, Number(e.target.value))}
                  className="agri-slider mt-1.5 h-2 w-full cursor-pointer rounded-lg bg-[#E4ECDE] dark:bg-slate-700"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-[#EBF1E6] pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label
                htmlFor="soil-type-select"
                className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
              >
                {t.advisor.soilType}
              </label>
              <select
                id="soil-type-select"
                value={input.soilType}
                onChange={(e) =>
                  updateSlider("soilType", e.target.value as SoilType)
                }
                className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3 py-2 text-sm font-semibold text-[#16241B] focus:border-[#064E3B] focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
              >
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
                  return (
                    <option key={st} value={st}>
                      {soilLabel}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <span className="text-xs font-semibold text-[#425A4A] dark:text-slate-300">
                {t.advisor.season}
              </span>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {SEASONS.map((season) => {
                  const seasonLabel =
                    season === "Kharif"
                      ? t.advisor.seasonKharif
                      : season === "Rabi"
                        ? t.advisor.seasonRabi
                        : t.advisor.seasonZaid;
                  return (
                    <button
                      key={season}
                      type="button"
                      onClick={() => updateSlider("season", season)}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        input.season === season
                          ? "border-[#1B4332] bg-[#1B4332] text-white dark:border-emerald-600 dark:bg-emerald-600"
                          : "border-[#D4DFCC] bg-[#FAFDF8] text-[#425A4A] hover:bg-[#EDF3E8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      }`}
                    >
                      {seasonLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2.5 text-xs font-semibold text-[#991B1B]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAdvisor(input)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#143326] disabled:opacity-50"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] px-4 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#043b2d] hover:shadow-[0_10px_24px_-8px_rgba(16,185,129,0.45)] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <SlidersHorizontal className="h-4 w-4" />
            )}
            {loading ? t.advisor.generating : t.advisor.generateBtn}
          </button>
        </div>

        <div className="lg:col-span-8">
          {loading ? (
            <div className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-emerald-400/15 dark:bg-[#131E1A]">
              <div className="shimmer-skeleton h-8 w-1/2 rounded-lg" />
              <div className="shimmer-skeleton h-56 w-full rounded-xl" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="shimmer-skeleton h-44 rounded-xl" />
                <div className="shimmer-skeleton h-44 rounded-xl" />
                <div className="shimmer-skeleton h-44 rounded-xl" />
              </div>
            </div>
          ) : latestCropPlan ? (
            <SoilAndCropResults
              result={latestCropPlan}
              onTranslated={(translated) => setLatestCropPlan(translated)}
            />
          ) : (
            <div className="relative flex h-full min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-emerald-900/20 bg-white/80 p-8 text-center dark:border-emerald-400/20 dark:bg-[#131E1A]/80">
              <WheatStalkFlourish className="absolute -bottom-3 -right-3 h-32 w-28 text-amber-600 opacity-10 dark:text-amber-400 dark:opacity-10" />
              <div className="flex h-14 w-14 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#E6F4EC] text-[#1B4332] dark:bg-emerald-950/70 dark:text-emerald-300">
                <SlidersHorizontal className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#1B4332] dark:text-emerald-300">
                {t.advisor.emptyTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-[#546B5C] dark:text-slate-400">
                {t("advisor.emptyDesc", { btn: t.advisor.generateBtn })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

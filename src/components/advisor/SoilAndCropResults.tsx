"use client";

import React, { useState } from "react";
import {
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
  ArrowRight,
  Award,
  CalendarClock,
  CheckCircle2,
  Droplets,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { TranslateResultBanner } from "@/components/common/TranslateResultBanner";
import { useApp } from "@/context/AppContext";
import { inferCropId } from "@/lib/crop-stages";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { getTargetLanguageLabel, WATER_REQ_LABELS } from "@/lib/language";
import type { CropAdvisorResult } from "@/lib/types";

export function SoilAndCropResults({
  result,
  onTranslated,
}: {
  result: CropAdvisorResult;
  onTranslated?: (translated: CropAdvisorResult) => void;
}) {
  const { t, language, theme, updateActiveCrop, showToast, showError } =
    useApp();
  const [translating, setTranslating] = useState(false);

  const resultLanguage = result.language ?? "en";
  const needsTranslation = Boolean(onTranslated && resultLanguage !== language);

  const handleTranslate = async () => {
    if (!onTranslated || translating) return;
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "crop-advice",
          payload: result,
          language: getTargetLanguageLabel(language),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as CropAdvisorResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Translation failed.");
      }
      onTranslated(data);
      showToast(
        t("chat.translatedSuccess", { lang: LANGUAGE_LABELS[language].native }),
        "success"
      );
    } catch (err) {
      showError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSetAsActiveCrop = (cropTitle: string) => {
    const matchedId = inferCropId(cropTitle);
    updateActiveCrop({
      cropId: matchedId,
      stageKey: "sowing",
      sowingDate: new Date().toISOString().slice(0, 10),
    });
    showToast(
      t("advisor.activeCropSetToast", { crop: cropTitle }),
      "success"
    );
  };

  const score = Math.max(0, Math.min(100, Math.round(result.soilHealthScore)));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (score / 100) * circumference;

  const isDark = theme === "dark";
  const axisTickColor = isDark ? "#CBD5E1" : "#1E293B";
  const gridStroke = isDark ? "rgba(255,255,255,0.08)" : "#E2E8F0";

  const chartData = result.nutrientComparison.map((item) => {
    const rawKey = item.nutrient.split(" ")[0].toLowerCase();
    const localizedName =
      rawKey === "nitrogen"
        ? t.advisor.nitrogenShort
        : rawKey === "phosphorus"
          ? t.advisor.phosphorusShort
          : rawKey === "potassium"
            ? t.advisor.potassiumShort
            : item.nutrient.split(" ")[0];
    return {
      name: localizedName,
      current: item.current,
      optimal: Math.round((item.optimalMin + item.optimalMax) / 2),
    };
  });

  const npkBadges = [
    {
      code: "N",
      ok: result.input.nitrogen >= 55 && result.input.nitrogen <= 115,
    },
    {
      code: "P",
      ok: result.input.phosphorus >= 30 && result.input.phosphorus <= 80,
    },
    {
      code: "K",
      ok: result.input.potassium >= 30 && result.input.potassium <= 85,
    },
    {
      code: `pH ${result.input.ph}`,
      ok: result.input.ph >= 6.0 && result.input.ph <= 7.6,
    },
  ];

  return (
    <div className="relative space-y-5 overflow-hidden rounded-2xl">
      {translating && <AgriRippleLoader variant="contained" />}
      {needsTranslation && (
        <TranslateResultBanner
          sourceLanguage={resultLanguage}
          targetLanguage={language}
          translating={translating}
          onTranslate={() => void handleTranslate()}
          subject="plan"
        />
      )}

      {/* Soil Health Score Radial Gauge Banner + NPK Balance */}
      <div className="agri-glass-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  strokeWidth="7"
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-700"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  strokeWidth="7"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="stroke-emerald-600 transition-[stroke-dashoffset] duration-700 dark:stroke-emerald-400"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-slate-900 dark:text-slate-50">
                  {score}
                </span>
                <span className="text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  / 100
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                {t.advisor.soilHealthChartTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {result.summary}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t.advisor.soilBalanceTitle}:
                </span>
                {npkBadges.map((b) => (
                  <span
                    key={b.code}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      b.ok
                        ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                        : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    }`}
                  >
                    {b.code} {b.ok ? "✓" : "!"}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridStroke}
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: axisTickColor, fontSize: 12, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisTickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: isDark
                    ? "1px solid rgba(255,255,255,0.14)"
                    : "1px solid #CBD5E1",
                  backgroundColor: isDark ? "#111820" : "#FFFFFF",
                  color: isDark ? "#F8FAFC" : "#0F172A",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="current"
                name={t.advisor.currentLabel}
                fill="#064E3B"
                radius={[6, 6, 0, 0]}
                barSize={26}
              />
              <Bar
                dataKey="optimal"
                name={t.advisor.optimalLabel}
                fill="#10B981"
                radius={[6, 6, 0, 0]}
                barSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Recommended Crop Cards */}
      <div className="agri-glass-card p-5">
        <h2 className="mb-3.5 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
          <Award className="h-5 w-5 text-amber-500" />
          {t.advisor.topCropsTitle}
        </h2>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {result.recommendations.map((rec, idx) => (
            <div
              key={rec.crop}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-transform duration-200 hover:-translate-y-0.5 ${
                idx === 0
                  ? "border-emerald-500/40 bg-emerald-50/70 dark:border-emerald-500/35 dark:bg-emerald-950/30"
                  : "border-emerald-950/10 bg-white/80 dark:border-white/[0.12] dark:bg-[#1A2430]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#064E3B] dark:text-emerald-400">
                    <Sprout className="h-3.5 w-3.5" /> #{idx + 1}
                  </span>
                  <span className="rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[11px] font-extrabold text-white dark:bg-emerald-600">
                    {rec.matchPercent}% {t.advisor.match}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-extrabold text-slate-900 dark:text-slate-50">
                  {rec.crop}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {rec.reason}
                </p>
              </div>

              <div className="mt-4 space-y-2 border-t border-emerald-950/10 pt-3 text-xs dark:border-white/[0.10]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.advisor.yieldPerAcre}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-slate-50">
                    {rec.expectedYieldPerAcre}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Droplets className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                    {t.advisor.waterReq}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-slate-50">
                    {WATER_REQ_LABELS[language][rec.waterRequirement] ??
                      rec.waterRequirement}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <TrendingUp className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    {t.advisor.estRoi}
                  </span>
                  <span className="font-bold text-[#064E3B] dark:text-emerald-300">
                    {rec.estimatedRoiPercent}% ({rec.estimatedNetProfitPerAcre})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleSetAsActiveCrop(rec.crop)}
                  className="mt-1 inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3 py-1.5 text-[11px] font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 active:scale-[0.98] dark:border-white/[0.14] dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {t.advisor.setActiveCropBtn.replace(" →", "")}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fertilizer & Soil Amendment Schedule */}
      <div className="agri-glass-card p-5">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
          <CalendarClock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          {t.advisor.fertilizerTimelineTitle}
        </h2>

        <div className="mt-4 space-y-3">
          {result.fertilizerSchedule.map((step, i) => (
            <div
              key={i}
              className="glass-panel flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-emerald-600">
                    {step.stage}
                  </span>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                    {step.timing}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-slate-50">
                  {step.fertilizer}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {step.purpose}
                </p>
              </div>
              <div className="shrink-0 rounded-xl border border-emerald-950/12 bg-white px-3 py-2 text-xs font-extrabold text-[#064E3B] dark:border-white/[0.12] dark:bg-[#111820] dark:text-emerald-300">
                {step.dosage}
              </div>
            </div>
          ))}
        </div>

        {result.soilAmendments.length > 0 && (
          <div className="mt-4 rounded-2xl border border-amber-300/60 bg-amber-50/80 p-3.5 dark:border-amber-500/30 dark:bg-amber-950/35">
            <p className="text-xs font-extrabold uppercase tracking-wide text-amber-900 dark:text-amber-300">
              {t.advisor.soilAmendmentTitle}
            </p>
            <ul className="mt-1.5 space-y-1">
              {result.soilAmendments.map((item, idx) => (
                <li
                  key={idx}
                  className="text-xs leading-relaxed text-amber-950 dark:text-amber-200"
                >
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

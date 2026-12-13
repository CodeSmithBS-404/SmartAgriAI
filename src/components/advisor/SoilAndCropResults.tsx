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
  Award,
  CalendarClock,
  Droplets,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { TranslateResultBanner } from "@/components/common/TranslateResultBanner";
import { useApp } from "@/context/AppContext";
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
  const { t, language, showToast, showError } = useApp();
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
        `Translated to ${LANGUAGE_LABELS[language].native}`,
        "success"
      );
    } catch (err) {
      showError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  };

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

  return (
    <div className="space-y-5">
      {needsTranslation && (
        <TranslateResultBanner
          sourceLanguage={resultLanguage}
          targetLanguage={language}
          translating={translating}
          onTranslate={() => void handleTranslate()}
          subject="plan"
        />
      )}
      <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1B4332] dark:text-emerald-300">
              {t.advisor.soilHealthChartTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#546B5C] dark:text-slate-400">{result.summary}</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#E6F4EC] px-3.5 py-2 dark:bg-emerald-950/70">
            <span className="text-xs font-semibold text-[#1B4332] dark:text-emerald-300">
              {t.advisor.scoreLabel}
            </span>
            <span className="text-xl font-extrabold text-[#1B4332] dark:text-emerald-300">
              {result.soilHealthScore}
            </span>
            <span className="text-xs text-[#40916C] dark:text-emerald-400">/100</span>
          </div>
        </div>

        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "#16241B", fontSize: 12, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#546B5C", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #DDE6D5",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="current"
                name={t.advisor.currentLabel}
                fill="#1B4332"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
              <Bar
                dataKey="optimal"
                name={t.advisor.optimalLabel}
                fill="#40916C"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#1B4332] dark:text-emerald-300">
          <Award className="h-5 w-5 text-[#D97706]" />
          {t.advisor.topCropsTitle}
        </h2>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {result.recommendations.map((rec, idx) => (
            <div
              key={rec.crop}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-300 ease-out hover:-translate-y-0.5 ${
                idx === 0
                  ? "border-[#40916C] bg-[#F5FBF7] dark:border-emerald-500/40 dark:bg-emerald-950/35"
                  : "border-emerald-900/10 bg-[#FAFBF7] dark:border-emerald-400/15 dark:bg-[#0D1512]/70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#40916C] dark:text-emerald-400">
                    <Sprout className="h-3.5 w-3.5" /> #{idx + 1}
                  </span>
                  <span className="rounded-full bg-[#1B4332] px-2.5 py-0.5 text-xs font-bold text-white dark:bg-emerald-600">
                    {rec.matchPercent}% {t.advisor.match}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-[#16241B] dark:text-slate-100">
                  {rec.crop}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#546B5C] dark:text-slate-300">
                  {rec.reason}
                </p>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-[#E4ECDE] pt-3 text-xs dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-[#546B5C] dark:text-slate-400">{t.advisor.yieldPerAcre}</span>
                  <span className="font-bold text-[#16241B] dark:text-slate-100">
                    {rec.expectedYieldPerAcre}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[#546B5C] dark:text-slate-400">
                    <Droplets className="h-3 w-3 text-[#2563EB]" />{" "}
                    {t.advisor.waterReq}
                  </span>
                  <span className="font-bold text-[#16241B] dark:text-slate-100">
                    {WATER_REQ_LABELS[language][rec.waterRequirement] ??
                      rec.waterRequirement}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[#546B5C] dark:text-slate-400">
                    <TrendingUp className="h-3 w-3 text-[#40916C]" />{" "}
                    {t.advisor.estRoi}
                  </span>
                  <span className="font-bold text-[#1B4332] dark:text-emerald-300">
                    {rec.estimatedRoiPercent}% ({rec.estimatedNetProfitPerAcre})
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#1B4332] dark:text-emerald-300">
          <CalendarClock className="h-5 w-5 text-[#40916C]" />
          {t.advisor.fertilizerTimelineTitle}
        </h2>

        <div className="mt-4 space-y-3">
          {result.fertilizerSchedule.map((step, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-3.5 dark:border-emerald-400/15 dark:bg-[#0D1512]/70 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#1B4332] px-2 py-0.5 text-[11px] font-bold text-white dark:bg-emerald-600">
                    {step.stage}
                  </span>
                  <span className="text-xs font-semibold text-[#D97706] dark:text-amber-400">
                    {step.timing}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[#16241B] dark:text-slate-100">
                  {step.fertilizer}
                </p>
                <p className="text-xs text-[#546B5C] dark:text-slate-400">{step.purpose}</p>
              </div>
              <div className="shrink-0 rounded-lg border border-[#D4DFCC] bg-white px-3 py-2 text-xs font-bold text-[#1B4332] dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300">
                {step.dosage}
              </div>
            </div>
          ))}
        </div>

        {result.soilAmendments.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-3.5 dark:border-amber-800/70 dark:bg-amber-950/40">
            <p className="text-xs font-bold uppercase tracking-wide text-[#92400E] dark:text-amber-300">
              {t.advisor.soilAmendmentTitle}
            </p>
            <ul className="mt-1.5 space-y-1">
              {result.soilAmendments.map((item, idx) => (
                <li key={idx} className="text-xs leading-relaxed text-[#78350F] dark:text-amber-200">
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

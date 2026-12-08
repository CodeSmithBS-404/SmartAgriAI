"use client";

import React from "react";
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
import { Award, CalendarClock, Droplets, Sprout, TrendingUp } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { CropAdvisorResult } from "@/lib/types";

export function SoilAndCropResults({ result }: { result: CropAdvisorResult }) {
  const { t } = useApp();

  const chartData = result.nutrientComparison.map((item) => ({
    name: item.nutrient.split(" ")[0],
    Current: item.current,
    "Optimal Target": Math.round((item.optimalMin + item.optimalMax) / 2),
  }));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DDE6D5] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1B4332]">
              {t.advisor.soilHealthChartTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#546B5C]">{result.summary}</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#E6F4EC] px-3.5 py-2">
            <span className="text-xs font-semibold text-[#1B4332]">Score</span>
            <span className="text-xl font-extrabold text-[#1B4332]">
              {result.soilHealthScore}
            </span>
            <span className="text-xs text-[#40916C]">/100</span>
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
                dataKey="Current"
                fill="#1B4332"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
              <Bar
                dataKey="Optimal Target"
                fill="#40916C"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DDE6D5] bg-white p-5 shadow-xs">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#1B4332]">
          <Award className="h-5 w-5 text-[#D97706]" />
          {t.advisor.topCropsTitle}
        </h2>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {result.recommendations.map((rec, idx) => (
            <div
              key={rec.crop}
              className={`flex flex-col justify-between rounded-xl border p-4 ${
                idx === 0
                  ? "border-[#40916C] bg-[#F5FBF7]"
                  : "border-[#E4ECDE] bg-[#FAFDF8]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#40916C]">
                    <Sprout className="h-3.5 w-3.5" /> #{idx + 1}
                  </span>
                  <span className="rounded-full bg-[#1B4332] px-2.5 py-0.5 text-xs font-bold text-white">
                    {rec.matchPercent}% {t.advisor.match}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-[#16241B]">
                  {rec.crop}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#546B5C]">
                  {rec.reason}
                </p>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-[#E4ECDE] pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#546B5C]">{t.advisor.yieldPerAcre}</span>
                  <span className="font-bold text-[#16241B]">
                    {rec.expectedYieldPerAcre}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[#546B5C]">
                    <Droplets className="h-3 w-3 text-[#2563EB]" />{" "}
                    {t.advisor.waterReq}
                  </span>
                  <span className="font-bold text-[#16241B]">
                    {rec.waterRequirement}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[#546B5C]">
                    <TrendingUp className="h-3 w-3 text-[#40916C]" />{" "}
                    {t.advisor.estRoi}
                  </span>
                  <span className="font-bold text-[#1B4332]">
                    {rec.estimatedRoiPercent}% ({rec.estimatedNetProfitPerAcre})
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#DDE6D5] bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#1B4332]">
          <CalendarClock className="h-5 w-5 text-[#40916C]" />
          {t.advisor.fertilizerTimelineTitle}
        </h2>

        <div className="mt-4 space-y-3">
          {result.fertilizerSchedule.map((step, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 rounded-xl border border-[#E4ECDE] bg-[#FAFDF8] p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#1B4332] px-2 py-0.5 text-[11px] font-bold text-white">
                    {step.stage}
                  </span>
                  <span className="text-xs font-semibold text-[#D97706]">
                    {step.timing}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[#16241B]">
                  {step.fertilizer}
                </p>
                <p className="text-xs text-[#546B5C]">{step.purpose}</p>
              </div>
              <div className="shrink-0 rounded-lg border border-[#D4DFCC] bg-white px-3 py-2 text-xs font-bold text-[#1B4332]">
                {step.dosage}
              </div>
            </div>
          ))}
        </div>

        {result.soilAmendments.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-3.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#92400E]">
              Soil Amendment Advisory
            </p>
            <ul className="mt-1.5 space-y-1">
              {result.soilAmendments.map((item, idx) => (
                <li key={idx} className="text-xs leading-relaxed text-[#78350F]">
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

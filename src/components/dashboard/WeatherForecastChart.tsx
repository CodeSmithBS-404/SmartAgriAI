"use client";

import React from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  Cloud,
  CloudLightning,
  CloudRain,
  Droplets,
  RefreshCw,
  Sun,
  Wind,
} from "lucide-react";
import { LeafSproutFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { SpraySuitability, WeatherForecastDay } from "@/lib/types";

function WeatherDayIcon({ icon }: { icon: WeatherForecastDay["icon"] }) {
  switch (icon) {
    case "sun":
      return <Sun className="h-5 w-5 text-[#D97706]" />;
    case "rain":
      return <CloudRain className="h-5 w-5 text-blue-600" />;
    case "storm":
      return <CloudLightning className="h-5 w-5 text-[#DC2626]" />;
    default:
      return <Cloud className="h-5 w-5 text-[#10B981]" />;
  }
}

function SuitabilityPill({
  label,
  status,
  statusText,
}: {
  label: string;
  status: SpraySuitability;
  statusText: string;
}) {
  const styles =
    status === "Good"
      ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
      : status === "Caution"
        ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
        : "bg-red-50 text-red-900 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800";

  return (
    <div
      className={`flex items-center justify-between rounded-lg px-2 py-1 text-[11px] font-bold ${styles}`}
    >
      <span className="opacity-80">{label}</span>
      <span>{statusText}</span>
    </div>
  );
}

export function WeatherForecastChart() {
  const {
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    language,
    t,
  } = useApp();

  const formatDayLabel = (day: WeatherForecastDay) => {
    if (day.dayLabel === "Today") return t.dashboard.today;
    if (day.dayLabel === "Tomorrow") return t.dashboard.tomorrow;
    const parsed = new Date(day.date);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString(LANGUAGE_LABELS[language].speechLang, {
        weekday: "short",
      });
    }
    return day.dayLabel;
  };

  const translateSuitability = (s: SpraySuitability) => {
    if (s === "Good") return t.dashboard.good;
    if (s === "Caution") return t.dashboard.caution;
    return t.dashboard.avoid;
  };

  if (weatherLoading && !weather) {
    return (
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm dark:border-emerald-400/15 dark:bg-[#131E1A] sm:p-6">
        <div className="shimmer-skeleton h-6 w-1/3 rounded-lg" />
        <div className="shimmer-skeleton mt-2 h-4 w-1/2 rounded-lg" />
        <div className="shimmer-skeleton mt-5 h-60 w-full rounded-xl" />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="shimmer-skeleton h-36 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (weatherError && !weather) {
    return (
      <section className="rounded-2xl bg-red-50 p-6 shadow-sm ring-1 ring-red-200 dark:bg-red-950/50 dark:ring-red-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-red-900 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
            <div>
              <h2 className="text-base font-bold">
                {t.dashboard.weatherUnavailableTitle}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm">{weatherError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refreshWeather()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#043b2d]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.common.retry}
          </button>
        </div>
      </section>
    );
  }

  if (!weather) {
    return null;
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-all duration-300 dark:border-emerald-400/15 dark:bg-[#131E1A] sm:p-6">
      <LeafSproutFlourish className="absolute -right-2 -top-2 h-24 w-24 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
            {t.dashboard.forecastTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {t.dashboard.forecastSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#064E3B]" />{" "}
            {t.dashboard.tempChartLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />{" "}
            {t.dashboard.humidityChartLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />{" "}
            {t.dashboard.rainProbChartLabel}
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={weather.forecast.map((d) => ({
              ...d,
              localizedDayLabel: formatDayLabel(d),
            }))}
            margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="humidityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E2E8F0"
              vertical={false}
            />
            <XAxis
              dataKey="localizedDayLabel"
              tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              domain={[0, 100]}
              tick={{ fill: "#64748B", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 50]}
              tick={{ fill: "#064E3B", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="°C"
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="humidity"
              name={t.dashboard.humidityChartLabel}
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#humidityFill)"
            />
            <Bar
              yAxisId="left"
              dataKey="rainProb"
              name={t.dashboard.rainProbChartLabel}
              fill="#D97706"
              radius={[6, 6, 0, 0]}
              barSize={24}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="tempAvg"
              name={t.dashboard.avgTempChartLabel}
              stroke="#064E3B"
              strokeWidth={3}
              dot={{ r: 4, fill: "#064E3B", strokeWidth: 2, stroke: "#FFFFFF" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {weather.forecast.map((day) => (
          <div
            key={day.date}
            className="flex flex-col justify-between rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-3.5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white hover:shadow-xs dark:border-emerald-400/15 dark:bg-[#0D1512]/70 dark:hover:bg-[#192822]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#064E3B] dark:text-emerald-300">
                  {formatDayLabel(day)}
                </span>
                <WeatherDayIcon icon={day.icon} />
              </div>
              <p className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {day.tempAvg}°C
                <span className="ml-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  ({day.tempMin}°–{day.tempMax}°)
                </span>
              </p>
              <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {day.condition}
              </p>
              <div className="mt-2.5 flex items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3 w-3 text-blue-600" /> {day.rainProb}%
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wind className="h-3 w-3 text-[#10B981]" /> {day.windKmh} km/h
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              <SuitabilityPill
                label={t.dashboard.sprayStatus}
                status={day.spraySuitability}
                statusText={translateSuitability(day.spraySuitability)}
              />
              <SuitabilityPill
                label={t.dashboard.irrigationStatus}
                status={day.irrigationSuitability}
                statusText={translateSuitability(day.irrigationSuitability)}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

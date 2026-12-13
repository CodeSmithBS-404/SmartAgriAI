"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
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

interface ChartDataRow extends WeatherForecastDay {
  localizedDayLabel: string;
}

type ChartViewMode = "overview" | "spray" | "tempRain";

function WeatherDayIcon({ icon }: { icon: WeatherForecastDay["icon"] }) {
  switch (icon) {
    case "sun":
      return <Sun className="h-4 w-4 text-[#D97706] dark:text-amber-300" />;
    case "rain":
      return <CloudRain className="h-4 w-4 text-sky-600 dark:text-sky-300" />;
    case "storm":
      return (
        <CloudLightning className="h-4 w-4 text-[#DC2626] dark:text-rose-400" />
      );
    default:
      return <Cloud className="h-4 w-4 text-slate-500 dark:text-slate-300" />;
  }
}

function FrostedChartTooltip({
  active,
  payload,
  labels,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDataRow }>;
  labels: {
    highLow: string;
    humidity: string;
    rain: string;
    wind: string;
    uv: string;
    verdictLabel: string;
    optimal: string;
    caution: string;
    avoid: string;
  };
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  const verdictStyle =
    row.spraySuitability === "Good"
      ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/30 dark:text-emerald-300"
      : row.spraySuitability === "Caution"
        ? "bg-amber-500/15 text-[#D97706] ring-amber-500/30 dark:text-amber-300"
        : "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300";

  const verdictText =
    row.spraySuitability === "Good"
      ? labels.optimal
      : row.spraySuitability === "Caution"
        ? labels.caution
        : labels.avoid;

  return (
    <div className="min-w-[210px] rounded-2xl border border-emerald-950/15 bg-white/95 p-3 text-xs shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-slate-900/95 dark:text-slate-100">
      <div className="flex items-center justify-between gap-2 border-b border-emerald-950/10 pb-1.5 dark:border-white/10">
        <span className="font-extrabold text-slate-900 dark:text-slate-50">
          {row.localizedDayLabel}
        </span>
        <WeatherDayIcon icon={row.icon} />
      </div>
      <div className="mt-2 space-y-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600 dark:text-slate-400">
            {labels.highLow}
          </span>
          <span className="font-extrabold text-[#064E3B] dark:text-emerald-300">
            {row.tempMax}° / {row.tempMin}°C
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600 dark:text-slate-400">
            {labels.rain}
          </span>
          <span className="font-bold text-[#D97706] dark:text-amber-300">
            {row.rainProb}% • {row.rainMm ?? 0} mm
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600 dark:text-slate-400">
            {labels.humidity}
          </span>
          <span className="font-bold text-teal-700 dark:text-teal-300">
            {row.humidity}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600 dark:text-slate-400">
            {labels.wind}
          </span>
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {row.windKmh} km/h
          </span>
        </div>
        {row.uvIndex !== undefined && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">
              {labels.uv}
            </span>
            <span className="font-bold text-amber-600 dark:text-amber-300">
              {row.uvIndex}
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5 border-t border-emerald-950/10 pt-2 dark:border-white/10">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {labels.verdictLabel}
        </p>
        <span
          className={`mt-1 inline-flex w-full items-center justify-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ring-1 ${verdictStyle}`}
        >
          {verdictText}
        </span>
      </div>
    </div>
  );
}

export const WeatherForecastChart = React.memo(function WeatherForecastChart() {
  const {
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    language,
    theme,
    t,
  } = useApp();

  const [viewMode, setViewMode] = useState<ChartViewMode>("overview");
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  const chartData = useMemo<ChartDataRow[]>(() => {
    if (!weather?.forecast) return [];
    return weather.forecast.slice(0, 7).map((day, idx) => {
      let localizedDayLabel = day.dayLabel;
      if (idx === 0) localizedDayLabel = t.dashboard.today;
      else if (idx === 1) localizedDayLabel = t.dashboard.tomorrow;
      else {
        const parsed = new Date(day.date);
        if (!Number.isNaN(parsed.getTime())) {
          localizedDayLabel = parsed.toLocaleDateString(
            LANGUAGE_LABELS[language].speechLang,
            { weekday: "short" },
          );
        }
      }
      return { ...day, localizedDayLabel };
    });
  }, [language, t.dashboard.today, t.dashboard.tomorrow, weather]);

  const safeSelectedIdx =
    chartData.length > 0 ? Math.min(selectedDayIdx, chartData.length - 1) : 0;
  const selectedDay = chartData[safeSelectedIdx] ?? null;

  const rightAxisConfig = useMemo(() => {
    const highest = chartData.reduce(
      (max, d) => Math.max(max, d.tempMax ?? d.tempAvg),
      35,
    );
    if (highest > 44) {
      return { domain: [0, 50] as [number, number], ticks: [0, 15, 30, 50] };
    }
    return { domain: [0, 45] as [number, number], ticks: [0, 15, 30, 45] };
  }, [chartData]);

  const translateSprayBadge = (s: SpraySuitability) => {
    if (s === "Good") return t.dashboard.optimalLabel;
    if (s === "Caution") return t.dashboard.caution;
    return t.dashboard.avoid;
  };

  if (weatherLoading && !weather) {
    return (
      <section className="agri-glass-card p-5 sm:p-6">
        <div className="shimmer-skeleton h-6 w-1/3 rounded-lg" />
        <div className="shimmer-skeleton mt-2 h-4 w-1/2 rounded-lg" />
        <div className="mt-5 rounded-2xl border border-emerald-950/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/40">
          <div className="shimmer-skeleton h-56 w-full rounded-xl" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-emerald-950/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/40"
            >
              <div className="shimmer-skeleton h-4 w-2/3 rounded" />
              <div className="shimmer-skeleton mt-2 h-6 w-1/2 rounded" />
              <div className="shimmer-skeleton mt-2.5 h-5 w-full rounded-full" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (weatherError && !weather) {
    return (
      <section className="rounded-2xl bg-red-50/90 p-6 shadow-sm ring-1 ring-red-200 dark:bg-red-950/50 dark:ring-red-800">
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
            className="inline-flex items-center gap-1.5 rounded-full bg-[#064E3B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#043b2d]"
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

  const isDark = theme === "dark";
  const axisColor = isDark ? "#94A3B8" : "#64748B";
  const tempStroke = isDark ? "#34D399" : "#064E3B";
  const gridStroke = isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";

  return (
    <section className="agri-glass-card relative overflow-hidden p-5 sm:p-6">
      <LeafSproutFlourish className="absolute -right-2 -top-2 h-24 w-24 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />

      {/* Top Header: Title + Legend + View Filter Pills */}
      <div className="relative z-10 mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
            {t.forecast7d.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
            {t.forecast7d.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Legend Pills */}
          <div className="flex flex-wrap items-center gap-2 rounded-full border border-emerald-950/10 bg-white/65 px-3 py-1.5 text-[11px] font-bold text-slate-700 dark:border-white/10 dark:bg-slate-950/45 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: tempStroke }}
              />
              {t.dashboard.tempChartLabel}
            </span>
            {viewMode === "overview" && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                {t.dashboard.humidityChartLabel}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
              {t.dashboard.rainProbChartLabel}
            </span>
          </div>

          {/* Interactive View Tabs: Overview | Spray Focus | Temp & Rain */}
          <div
            role="group"
            aria-label={t.dashboard.sprayStatus}
            className="flex items-center rounded-full border border-emerald-950/10 bg-white/65 p-0.5 dark:border-white/10 dark:bg-slate-950/45"
          >
            {(
              [
                { id: "overview", label: t.forecast7d.overviewTab },
                { id: "spray", label: t.forecast7d.sprayFocusTab },
                { id: "tempRain", label: t.forecast7d.tempRainTab },
              ] as const
            ).map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setViewMode(opt.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
                    active
                      ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500"
                      : "text-slate-600 hover:text-[#064E3B] dark:text-slate-300 dark:hover:text-emerald-300"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 7-Day Composed Chart */}
      <div className="relative z-10 h-60 w-full sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 8, left: -14, bottom: 0 }}
          >
            <defs>
              <linearGradient id="humiditySplineFill7d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="rainBarGradient7d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#EA580C" stopOpacity={0.25} />
              </linearGradient>
              <linearGradient id="rainBarActive7d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={1} />
                <stop offset="100%" stopColor="#EA580C" stopOpacity={0.55} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke={gridStroke}
              vertical={false}
            />
            <XAxis
              dataKey="localizedDayLabel"
              tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              yAxisId="left"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              padding={{ top: 12, bottom: 8 }}
              tickMargin={6}
              tick={{ fill: axisColor, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={rightAxisConfig.domain}
              ticks={rightAxisConfig.ticks}
              padding={{ top: 12, bottom: 8 }}
              tickMargin={6}
              tick={{ fill: tempStroke, fontSize: 11, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              unit="°C"
            />
            <Tooltip
              cursor={{
                fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(6,78,59,0.04)",
              }}
              content={
                <FrostedChartTooltip
                  labels={{
                    highLow: t.forecast7d.highLowLabel,
                    humidity: t.dashboard.humidityChartLabel,
                    rain: t.dashboard.rainProbChartLabel,
                    wind: t.forecast7d.windLabel,
                    uv: t.forecast7d.uvIndexLabel,
                    verdictLabel: t.dashboard.sprayVerdictLabel,
                    optimal: t.dashboard.optimalSprayWindow,
                    caution: t.dashboard.cautionSprayWindow,
                    avoid: t.dashboard.avoidSprayWindow,
                  }}
                />
              }
            />

            {viewMode === "overview" && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="humidity"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#humiditySplineFill7d)"
              />
            )}

            <Bar
              yAxisId="left"
              dataKey="rainProb"
              radius={[10, 10, 0, 0]}
              barSize={20}
            >
              {chartData.map((entry, idx) => (
                <Cell
                  key={entry.date}
                  fill={
                    idx === safeSelectedIdx
                      ? "url(#rainBarActive7d)"
                      : "url(#rainBarGradient7d)"
                  }
                />
              ))}
            </Bar>

            {viewMode === "tempRain" && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tempMax"
                stroke="#F59E0B"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            )}

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="tempAvg"
              stroke={tempStroke}
              strokeWidth={3}
              dot={(props: { cx?: number; cy?: number; index?: number }) => {
                const { cx, cy, index } = props;
                if (cx === undefined || cy === undefined || index === undefined) {
                  return <g key={`empty-${index ?? 0}`} />;
                }
                const isSelected = index === safeSelectedIdx;
                return (
                  <circle
                    key={`dot-${index}`}
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 6.5 : 4.2}
                    fill={isSelected ? tempStroke : isDark ? "#060D0A" : "#FFFFFF"}
                    stroke={isSelected ? "#FFFFFF" : tempStroke}
                    strokeWidth={2.5}
                  />
                );
              }}
              activeDot={{
                r: 6.5,
                fill: tempStroke,
                stroke: "#FFFFFF",
                strokeWidth: 2,
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Single-Row Interactive 7-Day Forecast Strip */}
      <div className="no-scrollbar relative z-10 mt-4 flex snap-x gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-7 lg:overflow-visible">
        {chartData.map((day, idx) => {
          const isSelected = idx === safeSelectedIdx;
          const sprayBadgeStyle =
            day.spraySuitability === "Good"
              ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/30 dark:text-emerald-300"
              : day.spraySuitability === "Caution"
                ? "bg-amber-500/15 text-[#D97706] ring-amber-500/30 dark:text-amber-300"
                : "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300";

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              className={`flex min-w-[126px] shrink-0 snap-start flex-col justify-between rounded-xl border p-3 text-left transition-all duration-200 lg:min-w-0 ${
                isSelected
                  ? "border-emerald-500 bg-white/90 shadow-md ring-2 ring-emerald-500/30 dark:border-emerald-400 dark:bg-slate-900/90"
                  : "border-emerald-950/10 bg-white/60 hover:-translate-y-0.5 hover:border-emerald-500/35 hover:bg-white/85 dark:border-white/10 dark:bg-slate-950/45 dark:hover:bg-slate-900/75"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <span className="truncate text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  {day.localizedDayLabel}
                </span>
                <WeatherDayIcon icon={day.icon} />
              </div>

              <div className="mt-1.5 flex w-full items-baseline justify-between gap-1">
                <span className="text-base font-extrabold text-slate-900 dark:text-slate-50">
                  {day.tempAvg}°
                </span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {day.tempMin}°–{day.tempMax}°
                </span>
              </div>

              <div className="mt-1.5 flex w-full items-center justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-0.5">
                  <Droplets className="h-3 w-3 text-sky-500" />
                  {day.rainProb}%
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Wind className="h-3 w-3 text-[#10B981]" />
                  {day.windKmh}
                </span>
              </div>

              <span
                className={`mt-2 inline-flex w-full items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-extrabold ring-1 ${sprayBadgeStyle}`}
              >
                {translateSprayBadge(day.spraySuitability)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expanded 1-Row Summary Bar for Selected Day */}
      {selectedDay && (
        <div className="relative z-10 mt-3.5 flex flex-col justify-between gap-2.5 rounded-2xl border border-emerald-950/10 bg-white/70 px-4 py-3 text-xs backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/55 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-bold text-slate-700 dark:text-slate-200">
            <span className="rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[11px] font-extrabold text-white dark:bg-emerald-500">
              {selectedDay.localizedDayLabel}
            </span>
            <span>
              {t.forecast7d.windLabel}: {selectedDay.windKmh} km/h
            </span>
            <span>
              {t.forecast7d.humidityLabel}: {selectedDay.humidity}%
            </span>
            <span>
              {t.forecast7d.rainAmountLabel}: {selectedDay.rainProb}% (
              {selectedDay.rainMm ?? 0} mm)
            </span>
            {selectedDay.uvIndex !== undefined && (
              <span>
                {t.forecast7d.uvIndexLabel}: {selectedDay.uvIndex}
              </span>
            )}
            {selectedDay.et0Mm !== undefined && (
              <span>
                {t.forecast7d.et0DayLabel}: {selectedDay.et0Mm} mm
              </span>
            )}
          </div>
          <p className="text-[11px] font-semibold text-[#064E3B] dark:text-emerald-300">
            <span className="text-slate-500 dark:text-slate-400">
              {t.forecast7d.recommendedActionLabel}:{" "}
            </span>
            {selectedDay.spraySuitability === "Good"
              ? t.forecast7d.actionOptimal
              : selectedDay.spraySuitability === "Caution"
                ? t.forecast7d.actionCaution
                : t.forecast7d.actionAvoid}
          </p>
        </div>
      )}
    </section>
  );
});

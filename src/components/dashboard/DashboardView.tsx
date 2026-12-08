"use client";

import React, { useSyncExternalStore } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudRain,
  Crosshair,
  Droplets,
  IndianRupee,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  SlidersHorizontal,
  SprayCan,
  Sprout,
  ThermometerSun,
  TrendingUp,
  Wind,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { WeatherForecastChart } from "./WeatherForecastChart";

export function DashboardView() {
  const {
    t,
    farmProfile,
    displayName,
    profileLoading,
    weather,
    weatherLoading,
    gpsDetecting,
    fetchWeatherByCity,
    fetchWeatherByCoords,
    detectCurrentLocation,
    setActiveTab,
    latestCropPlan,
    mandiData,
    mandiLoading,
  } = useApp();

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

  const firstName = displayName.split(" ")[0] || "Farmer";

  const topMandiRecord = mandiData?.records.reduce(
    (best, item) => (item.modalPrice > best.modalPrice ? item : best),
    mandiData.records[0]
  );

  const alertStyles =
    weather?.smartAlert.severity === "danger"
      ? "bg-red-50 text-red-950 ring-1 ring-red-200"
      : weather?.smartAlert.severity === "warning"
        ? "bg-amber-50 text-amber-950 ring-1 ring-amber-200"
        : "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200";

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
      <section className="rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] p-5 text-white shadow-md sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              {farmProfile.farmName} •{" "}
              {weather?.locationName || farmProfile.farmLocation}
            </p>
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
                Weather unavailable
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
              <span>Use Current Location</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (
                  farmProfile.farmLat !== undefined &&
                  farmProfile.farmLat !== null &&
                  farmProfile.farmLon !== undefined &&
                  farmProfile.farmLon !== null
                ) {
                  void fetchWeatherByCoords(
                    farmProfile.farmLat,
                    farmProfile.farmLon
                  );
                } else {
                  void fetchWeatherByCity(
                    weather?.locationName || farmProfile.farmLocation || "Siliguri"
                  );
                }
              }}
              disabled={weatherLoading}
              aria-label="Refresh weather"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${weatherLoading ? "animate-spin" : ""}`}
              />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Live Weather Smart Action Alert Banner */}
        {weather && (
          <div
            className={`mt-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm shadow-xs ${alertStyles}`}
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
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("advisor")}
          className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#10B981]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.dashboard.soilHealthScore}
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-[#064E3B]">
              <Activity className="h-4 w-4 text-[#10B981]" />
            </div>
          </div>
          {latestCropPlan ? (
            <>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                {latestCropPlan.soilHealthScore}
                <span className="text-sm font-semibold text-slate-400">
                  {" "}
                  / 100
                </span>
              </p>
              <p className="mt-1.5 inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B]">
                Top: {latestCropPlan.recommendations[0]?.crop}
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-xl font-extrabold text-[#064E3B]">
                Analyze Soil
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Run Crop Advisor with your NPK values
              </p>
            </>
          )}
        </button>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.dashboard.moistureRainRisk}
            </span>
            <div className="rounded-xl bg-amber-50 p-2.5 text-[#D97706]">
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
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                {weather.rainRiskPercent}%
                <span className="ml-1.5 text-xs font-bold text-[#D97706]">
                  24h Risk
                </span>
              </p>
              <p className="mt-1.5 text-xs font-medium text-slate-500">
                Humidity {weather.humidity}% • Wind {weather.windKmh} km/h
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-xl font-extrabold text-slate-400">—</p>
              <p className="mt-1 text-xs text-slate-500">
                Waiting for OpenWeatherMap sync
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#10B981]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.dashboard.activeCropStage}
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-[#10B981]">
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
              <p className="mt-3 truncate text-xl font-extrabold text-slate-900">
                {farmProfile.primaryCrop}
              </p>
              <p className="mt-1.5 truncate text-xs font-semibold text-slate-500">
                {farmProfile.cropStage} • {farmProfile.acreage} acres
              </p>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("market")}
          className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#10B981]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.dashboard.topMarketPrice}
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-[#064E3B]">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          {mandiLoading && !topMandiRecord ? (
            <div className="mt-3 space-y-2">
              <div className="shimmer-skeleton h-8 w-28 rounded-lg" />
              <div className="shimmer-skeleton h-4 w-36 rounded-lg" />
            </div>
          ) : topMandiRecord ? (
            <>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                ₹{topMandiRecord.modalPrice.toLocaleString("en-IN")}
                <span className="text-xs font-semibold text-slate-400">
                  {" "}
                  / qtl
                </span>
              </p>
              <p className="mt-1.5 truncate text-xs font-bold text-[#10B981]">
                {topMandiRecord.commodity} • {topMandiRecord.market}
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-xl font-extrabold text-[#064E3B]">
                View Mandi Prices
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Open Mandi &amp; Profit for live AGMARKNET rates
              </p>
            </>
          )}
        </button>
      </section>

      {/* Actionable Spray & Field Window Card */}
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B]">
              <SprayCan className="h-5 w-5 text-[#10B981]" />
              Spray &amp; Field Window
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Real-time agronomy guidance derived from OpenWeather wind, rain,
              temperature &amp; humidity
            </p>
          </div>
          {weather && (
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                <Wind className="h-3.5 w-3.5 text-[#10B981]" />
                {weather.windKmh} km/h
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                <Droplets className="h-3.5 w-3.5 text-blue-600" />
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
                  ? "bg-emerald-50/70 ring-emerald-200"
                  : "bg-red-50/70 ring-red-200"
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
                        ? "bg-[#064E3B] text-white"
                        : "bg-[#DC2626] text-white"
                    }`}
                  >
                    {spraySafe ? "Safe to Spray" : "Avoid Spraying"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {spraySafe
                    ? `Low wind (${weather.windKmh} km/h) and low rain risk (${weather.rainRiskPercent}%). Ideal window for foliar nutrients or protective spraying.`
                    : avoidSpray && weather.windKmh > 15
                      ? `High wind speed (${weather.windKmh} km/h > 15 km/h) will cause spray drift. Postpone spraying until calm hours.`
                      : `Rain expected (${weather.rainRiskPercent}% risk). Delay spraying so treatments are not washed off leaves.`}
                </p>
              </div>
            </div>

            {/* Irrigation Advisory Badge */}
            <div
              className={`flex items-start gap-3.5 rounded-2xl p-4 ring-1 ${
                rainIrrigationHold
                  ? "bg-amber-50/80 ring-amber-200"
                  : highHeatOrDry
                    ? "bg-amber-50/80 ring-amber-200"
                    : "bg-emerald-50/70 ring-emerald-200"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  rainIrrigationHold || highHeatOrDry
                    ? "bg-[#D97706] text-white"
                    : "bg-[#064E3B] text-white"
                }`}
              >
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    rainIrrigationHold || highHeatOrDry
                      ? "bg-[#D97706] text-white"
                      : "bg-[#064E3B] text-white"
                  }`}
                >
                  {rainIrrigationHold
                    ? "Irrigation Advisory: Pause"
                    : highHeatOrDry
                      ? "Irrigation Advisory: Prioritize"
                      : "Irrigation Advisory: Normal"}
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {rainIrrigationHold
                    ? `Rainfall probability is ${weather.rainRiskPercent}%. Hold irrigation to save water and prevent root waterlogging.`
                    : highHeatOrDry
                      ? `High heat (${weather.currentTemp}°C) or low humidity (${weather.humidity}%). Irrigate early morning or after sunset to minimize evaporation.`
                      : `Moderate temperature (${weather.currentTemp}°C) and ${weather.humidity}% humidity. Follow your crop's regular irrigation schedule.`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-500">
            Sync OpenWeatherMap above to unlock live spray &amp; irrigation
            windows.
          </p>
        )}
      </section>

      {/* 5-Day Live Weather & Spray Suitability */}
      <WeatherForecastChart />

      {/* Quick Actions Grid */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-[#064E3B]">
          {t.dashboard.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              tab: "scanner" as const,
              title: t.dashboard.scanLeafBtn,
              desc: t.dashboard.scanLeafDesc,
              icon: ScanLine,
              accent: "bg-[#064E3B] text-white",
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
              accent: "bg-emerald-800 text-white",
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.tab}
                type="button"
                onClick={() => setActiveTab(action.tab)}
                className="group flex flex-col justify-between rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#10B981]/50"
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl shadow-xs ${action.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-base font-extrabold text-slate-900">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {action.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#064E3B] group-hover:text-[#10B981]">
                  Open{" "}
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

"use client";

import React, { useState } from "react";
import {
  Crosshair,
  Globe,
  Loader2,
  LogOut,
  Search,
  Sprout,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { Language } from "@/lib/types";

export function TopBar() {
  const {
    language,
    setLanguage,
    t,
    displayName,
    signOut,
    farmProfile,
    updateFarmProfile,
    weather,
    weatherLoading,
    fetchWeatherByCity,
    fetchWeatherByCoords,
    showError,
    showToast,
  } = useApp();

  const [cityDraft, setCityDraft] = useState<string | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);

  const cityInput = cityDraft ?? weather?.locationName ?? farmProfile.farmLocation;

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = cityInput.trim();
    if (!clean) return;
    setCityDraft(null);
    void fetchWeatherByCity(clean);
    void updateFarmProfile({ ...farmProfile, farmLocation: clean });
  };

  const handleUseGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      showError("Browser GPS geolocation is not supported on this device.");
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        setCityDraft(null);
        void fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
        showToast("Updated weather from device GPS", "success");
      },
      (err) => {
        setLocatingGps(false);
        showError(`Location access denied or unavailable: ${err.message}`);
      },
      { timeout: 10000 }
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#F8FAFC]/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Mobile Brand Header */}
        <div className="flex items-center gap-2.5 md:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#064E3B] text-white shadow-sm">
            <Sprout className="h-5 w-5 text-[#10B981]" />
          </div>
          <div>
            <p className="text-sm font-extrabold leading-tight text-[#064E3B]">
              {t.appName}
            </p>
            <p className="text-[11px] font-medium text-slate-500">{t.tagline}</p>
          </div>
        </div>

        {/* City Search + GPS Weather Trigger */}
        <form
          onSubmit={handleCitySearch}
          className="flex flex-1 items-center gap-1.5 sm:max-w-xs"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#10B981]" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityDraft(e.target.value)}
              placeholder="Search city (e.g. Siliguri)"
              aria-label={t.locationLabel}
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs font-semibold text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none sm:text-sm"
            />
          </div>
          <button
            type="button"
            onClick={handleUseGps}
            disabled={locatingGps || weatherLoading}
            title="Use browser GPS coordinates"
            aria-label="Use browser GPS coordinates"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#064E3B] shadow-xs transition hover:bg-emerald-50 disabled:opacity-50"
          >
            {locatingGps ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#10B981]" />
            ) : (
              <Crosshair className="h-3.5 w-3.5 text-[#10B981]" />
            )}
          </button>
        </form>

        {/* Right Controls: User Full Name, Language Switcher, Sign Out */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] shadow-xs ring-1 ring-slate-200/80 lg:inline-flex">
            <User className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="max-w-[140px] truncate">{displayName}</span>
          </div>

          <div
            className="flex items-center rounded-xl bg-white p-0.5 shadow-xs ring-1 ring-slate-200/80"
            role="group"
            aria-label="Language switcher"
          >
            <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#10B981] sm:block" />
            {(Object.keys(LANGUAGE_LABELS) as Language[]).map((langKey) => {
              const active = language === langKey;
              return (
                <button
                  key={langKey}
                  type="button"
                  onClick={() => {
                    setLanguage(langKey);
                    showToast(
                      `Language switched to ${LANGUAGE_LABELS[langKey].native}`,
                      "info"
                    );
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#064E3B] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="sm:hidden">
                    {LANGUAGE_LABELS[langKey].code}
                  </span>
                  <span className="hidden sm:inline">
                    {LANGUAGE_LABELS[langKey].native}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            title={`Sign out (${displayName})`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs ring-1 ring-slate-200/80 transition hover:bg-red-50 hover:text-[#DC2626] hover:ring-red-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

"use client";

import React from "react";
import { Globe, LogOut, Sprout, User } from "lucide-react";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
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
    location,
    selectLocation,
    showToast,
  } = useApp();

  const currentCityLabel =
    location.label ||
    [location.city, location.state, location.country].filter(Boolean).join(", ");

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

        {/* Fast-Typing City Autocomplete + GPS Auto-Detect */}
        <div className="min-w-[230px] flex-1 sm:max-w-md">
          <LocationAutocomplete
            compact
            showSearchButton
            valueLabel={currentCityLabel}
            onSelectLocation={(loc) => void selectLocation(loc)}
            onNotice={(msg) => showToast(msg, "info")}
            placeholder="Search city, town, or PIN (e.g. Patna, 734001)"
            gpsButtonTitle="Use Current Location"
          />
        </div>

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

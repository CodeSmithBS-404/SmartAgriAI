"use client";

import React from "react";
import Link from "next/link";
import { Globe, LogOut, Moon, Sprout, Sun, User } from "lucide-react";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { Language } from "@/lib/types";

export function TopBar() {
  const {
    activeTab,
    language,
    setLanguage,
    theme,
    toggleTheme,
    setActiveTab,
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
    <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-[#FAFBF7]/95 backdrop-blur-md transition-colors duration-300 dark:border-emerald-400/15 dark:bg-[#0D1512]/95">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Clickable Mobile Brand Logo + Heading */}
        <Link
          href="/dashboard"
          onClick={() => setActiveTab("dashboard")}
          className="group flex cursor-pointer items-center gap-2.5 rounded-xl pr-1 transition duration-300 hover:opacity-90 md:hidden"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] text-white shadow-sm transition-transform duration-300 group-hover:scale-105 dark:bg-emerald-600">
            <Sprout className="h-5 w-5 text-[#10B981] dark:text-white" />
          </div>
          <div>
            <p className="text-sm font-extrabold leading-tight text-[#064E3B] dark:text-emerald-300">
              {t.appName}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.tagline}
            </p>
          </div>
        </Link>

        {/* Fast-Typing City / PIN Autocomplete + GPS Auto-Detect */}
        <div className="min-w-[230px] flex-1 sm:max-w-md">
          <LocationAutocomplete
            compact
            showSearchButton
            valueLabel={currentCityLabel}
            onSelectLocation={(loc) => void selectLocation(loc)}
            onNotice={(msg) => showToast(msg, "info")}
            placeholder={
              activeTab === "market"
                ? t.location.globalPlaceholder
                : t.location.searchPlaceholder
            }
            gpsButtonTitle={t.location.gpsButtonTitle}
          />
        </div>

        {/* Right Controls: User Full Name, Theme Toggle, Language Switcher, Sign Out */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-xl border border-emerald-900/10 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300 lg:inline-flex">
            <User className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="max-w-[140px] truncate">{displayName}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? t.common.switchToLight : t.common.switchToDark
            }
            title={
              theme === "dark" ? t.common.switchToLight : t.common.switchToDark
            }
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-emerald-900/10 bg-white text-slate-700 shadow-xs transition-all duration-300 hover:bg-emerald-50 hover:text-[#064E3B] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-amber-300 dark:hover:bg-[#1B2A24]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <div
            className="flex items-center rounded-xl border border-emerald-900/10 bg-white p-0.5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]"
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
                      t("common.languageSwitched", {
                        lang: LANGUAGE_LABELS[langKey].native,
                      }),
                      "info"
                    );
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/10 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-slate-200 dark:hover:border-red-800 dark:hover:bg-red-950/50 dark:hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.common.signOut}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

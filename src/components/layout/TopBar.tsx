"use client";

import React from "react";
import Link from "next/link";
import { LogOut, Moon, Sprout, Sun, User } from "lucide-react";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { useApp } from "@/context/AppContext";

export function TopBar() {
  const {
    activeTab,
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
    <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-[#F4F8F5]/80 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#060D0A]/80">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:gap-3 sm:px-6">
        {/* Clickable Mobile Brand Logo + Heading */}
        <Link
          href="/dashboard"
          onClick={() => setActiveTab("dashboard")}
          className="group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-xl pr-1 transition duration-300 hover:opacity-90 md:hidden"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] text-white shadow-sm transition-transform duration-300 group-hover:scale-105 dark:bg-emerald-600">
            <Sprout className="h-5 w-5 text-[#10B981] dark:text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-tight text-[#064E3B] dark:text-emerald-300">
              {t.appName}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.tagline}
            </p>
          </div>
        </Link>

        {/* Fast-Typing City / PIN Autocomplete + GPS Auto-Detect */}
        <div className="order-3 w-full min-w-0 md:order-none md:w-auto md:min-w-[200px] md:max-w-md md:flex-1">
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
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-emerald-950/10 bg-white/80 text-slate-700 shadow-xs backdrop-blur-md transition-all duration-300 hover:bg-emerald-50 hover:text-[#064E3B] active:scale-[0.95] dark:border-white/10 dark:bg-slate-900/60 dark:text-amber-300 dark:hover:bg-slate-800/80"
          >
            <Sun
              className={`absolute h-4 w-4 transition-all duration-300 ${
                theme === "dark"
                  ? "rotate-0 scale-100 opacity-100"
                  : "-rotate-90 scale-50 opacity-0"
              }`}
            />
            <Moon
              className={`absolute h-4 w-4 transition-all duration-300 ${
                theme === "dark"
                  ? "rotate-90 scale-50 opacity-0"
                  : "rotate-0 scale-100 opacity-100"
              }`}
            />
          </button>

          <LanguageSwitcher compactMobile />

          <button
            type="button"
            onClick={() => void signOut()}
            title={`Sign out (${displayName})`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-950/10 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs backdrop-blur-md transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] active:scale-[0.97] dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-red-800 dark:hover:bg-red-950/50 dark:hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.common.signOut}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

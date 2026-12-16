"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ChevronDown,
  Clock,
  CloudRain,
  Crosshair,
  Loader2,
  LogOut,
  MapPin,
  MonitorSmartphone,
  Moon,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
  User,
  X,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { UserAvatar } from "@/components/UserAvatar";
import { useApp } from "@/context/AppContext";
import { formatSessionDuration } from "@/lib/session-activity";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function TopBar() {
  const isClient = useIsClient();
  const {
    activeTab,
    theme,
    toggleTheme,
    setActiveTab,
    t,
    authUser,
    displayName,
    avatarUrl,
    sessionMeta,
    openSignOutModal,
    signOut,
    isSigningOut,
    location,
    weather,
    selectLocation,
    detectCurrentLocation,
    gpsDetecting,
    showToast,
  } = useApp();

  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!locationSheetOpen && !accountSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLocationSheetOpen(false);
        setAccountSheetOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    const id = accountSheetOpen
      ? window.setInterval(() => setNowMs(Date.now()), 30000)
      : undefined;
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
      if (id) window.clearInterval(id);
    };
  }, [accountSheetOpen, locationSheetOpen]);

  const currentCityLabel =
    location.label ||
    [location.city, location.state, location.country].filter(Boolean).join(", ");

  const activeDuration = sessionMeta
    ? formatSessionDuration(nowMs - sessionMeta.loginAt)
    : "<1m";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-white/95 shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.5)] transition-colors duration-200 md:bg-white/68 md:backdrop-blur-xl md:backdrop-saturate-[160%] dark:border-white/10 dark:bg-[#0D131A]/95 dark:shadow-none md:dark:bg-slate-950/65">
        {/* Compact Native Mobile Top App Bar (< md, sticky h-14) */}
        <div className="flex h-14 items-center justify-between gap-2 px-3 md:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Link
              href="/dashboard"
              onClick={() => setActiveTab("dashboard")}
              aria-label={t.appName}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-tl-xl rounded-br-xl rounded-tr-md rounded-bl-md bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
            >
              <Sprout className="h-4 w-4 text-[#10B981] dark:text-white" />
            </Link>

            <button
              type="button"
              onClick={() => setLocationSheetOpen(true)}
              className="flex h-9 min-w-0 flex-1 max-w-[205px] items-center gap-1.5 rounded-full border border-emerald-950/12 bg-emerald-50/80 px-2.5 text-left text-xs font-semibold text-slate-800 transition-colors active:scale-[0.98] dark:border-white/12 dark:bg-[#1A2430] dark:text-slate-100"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="min-w-0 flex-1 truncate font-semibold">
                {location.city || currentCityLabel}
              </span>
              <span className="shrink-0 text-slate-400">·</span>
              <span className="shrink-0 font-extrabold text-[#064E3B] dark:text-emerald-300">
                {weather ? `${Math.round(weather.currentTemp)}°C` : "--"}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 opacity-60" />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <LanguageSwitcher singlePillMobile />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? t.common.switchToLight : t.common.switchToDark
              }
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-950/12 bg-white text-slate-700 active:scale-95 dark:border-white/12 dark:bg-[#1A2430] dark:text-amber-300"
            >
              <Sun
                className={`absolute h-4 w-4 transition-[transform,opacity] duration-200 ${
                  theme === "dark"
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-50 opacity-0"
                }`}
              />
              <Moon
                className={`absolute h-4 w-4 transition-[transform,opacity] duration-200 ${
                  theme === "dark"
                    ? "rotate-90 scale-50 opacity-0"
                    : "rotate-0 scale-100 opacity-100"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setAccountSheetOpen(true)}
              aria-label={displayName}
              className="inline-flex shrink-0 items-center justify-center rounded-full active:scale-95"
            >
              <UserAvatar
                name={displayName}
                email={authUser?.email}
                avatarUrl={avatarUrl}
                size="md"
              />
            </button>
          </div>
        </div>

        {/* Desktop Top Header (md+) */}
        <div className="hidden items-center justify-between gap-2.5 px-4 py-3 lg:gap-3 lg:px-6 md:flex">
          {/* Fast-Typing City / PIN Autocomplete + GPS Auto-Detect + Quick Jump */}
          <div className="flex min-w-[200px] max-w-[460px] flex-1 items-center gap-2">
            <div className="min-w-0 flex-1">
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
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("smartagri:open-quick-jump"))
              }
              title="Quick Jump (Ctrl+K / ⌘K)"
              aria-label="Quick Jump (Ctrl+K)"
              className="glass-pill hidden h-9 shrink-0 items-center gap-1.5 px-2.5 text-[11px] font-bold text-slate-600 transition-colors hover:text-[#064E3B] dark:text-slate-300 dark:hover:text-emerald-300 lg:inline-flex"
            >
              <Search className="h-3.5 w-3.5 text-[#10B981]" />
              <kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-sans text-[10px] font-extrabold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right Controls: User Full Name, Theme Toggle, Language Switcher, Sign Out */}
          <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              title={t.nav.history}
              className="glass-pill hidden items-center gap-2 py-1 pl-1.5 pr-3 text-xs font-bold text-[#064E3B] transition-colors hover:border-emerald-500/40 dark:text-emerald-300 xl:inline-flex"
            >
              <UserAvatar
                name={displayName}
                email={authUser?.email}
                avatarUrl={avatarUrl}
                size="xs"
              />
              <span className="max-w-[140px] truncate">{displayName}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? t.common.switchToLight : t.common.switchToDark
              }
              title={
                theme === "dark" ? t.common.switchToLight : t.common.switchToDark
              }
              className="glass-pill relative inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden text-slate-700 hover:text-[#064E3B] dark:text-amber-300"
            >
              <Sun
                className={`absolute h-4 w-4 transition-[transform,opacity] duration-200 ease-out ${
                  theme === "dark"
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-50 opacity-0"
                }`}
              />
              <Moon
                className={`absolute h-4 w-4 transition-[transform,opacity] duration-200 ease-out ${
                  theme === "dark"
                    ? "rotate-90 scale-50 opacity-0"
                    : "rotate-0 scale-100 opacity-100"
                }`}
              />
            </button>

            <LanguageSwitcher compactMobile />

            <button
              type="button"
              onClick={openSignOutModal}
              title={`Sign out (${displayName})`}
              className="glass-pill inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-red-200 hover:bg-red-50/80 hover:text-[#DC2626] dark:text-slate-200 dark:hover:border-red-800 dark:hover:bg-red-950/50 dark:hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Location & Weather Bottom Sheet */}
      {isClient &&
        locationSheetOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.location.searchPlaceholder}
            onClick={() => setLocationSheetOpen(false)}
            className="fixed inset-0 z-[105] flex items-end justify-center bg-black/60 backdrop-blur-xs md:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-t-[28px] border-t border-emerald-950/15 bg-white p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-slate-900 shadow-2xl dark:border-white/[0.14] dark:bg-[#111820] dark:text-slate-50"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                      {location.city}
                      {location.state ? `, ${location.state}` : ""}
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {weather
                        ? `${Math.round(weather.currentTemp)}°C · ${weather.condition} · ${weather.rainRiskPercent}%`
                        : currentCityLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLocationSheetOpen(false)}
                  aria-label={t.common.dismiss}
                  className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <LocationAutocomplete
                  showSearchButton
                  valueLabel={currentCityLabel}
                  onSelectLocation={(loc) => {
                    void selectLocation(loc);
                    setLocationSheetOpen(false);
                  }}
                  onNotice={(msg) => showToast(msg, "info")}
                  placeholder={t.location.globalPlaceholder}
                  gpsButtonTitle={t.location.gpsButtonTitle}
                />

                <button
                  type="button"
                  disabled={gpsDetecting}
                  onClick={() => {
                    detectCurrentLocation();
                    setLocationSheetOpen(false);
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#064E3B] to-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-60 dark:from-emerald-600 dark:to-teal-600"
                >
                  {gpsDetecting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Crosshair className="h-4 w-4" />
                  )}
                  <span>{t.dashboard.useCurrentLocation}</span>
                </button>

                {weather && (
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/[0.1] dark:bg-[#1A2430]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                      <CloudRain className="h-4 w-4 text-sky-500" />
                      {weather.condition}
                    </span>
                    <span className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                      {weather.currentTemp}°C • {weather.humidity}% RH
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Mobile Account & Session Bottom Sheet */}
      {isClient &&
        accountSheetOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={displayName}
            onClick={() => {
              if (!isSigningOut) setAccountSheetOpen(false);
            }}
            className="fixed inset-0 z-[105] flex items-end justify-center bg-black/60 backdrop-blur-xs md:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-t-[28px] border-t border-emerald-950/15 bg-white p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-slate-900 shadow-2xl dark:border-white/[0.14] dark:bg-[#111820] dark:text-slate-50"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar
                    name={displayName}
                    email={authUser?.email}
                    avatarUrl={avatarUrl}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-extrabold text-slate-900 dark:text-slate-50">
                      {displayName}
                    </h2>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {authUser?.email || ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => setAccountSheetOpen(false)}
                  aria-label={t.common.dismiss}
                  className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/[0.12] dark:bg-[#1A2430]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {t("auth.activeForLabel", { duration: activeDuration })}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-[#064E3B] dark:text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {t.history.sessionStatusActive}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-white/[0.12] dark:bg-[#1A2430]">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t.nav.quickPreferencesLabel}
                </span>
                <LanguageSwitcher />
              </div>

              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setAccountSheetOpen(false);
                    setActiveTab("history");
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-100"
                >
                  <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.nav.history}</span>
                </button>

                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => {
                    setAccountSheetOpen(false);
                    void signOut("local");
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t.common.signOut}</span>
                </button>

                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => {
                    setAccountSheetOpen(false);
                    void signOut("global");
                  }}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-700 disabled:opacity-50 dark:text-rose-300"
                >
                  <MonitorSmartphone className="h-4 w-4" />
                  <span>{t.auth.signOutAllDevicesBtn}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

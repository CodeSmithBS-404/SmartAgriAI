"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  History,
  Info,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  MapPin,
  MessageSquareText,
  Moon,
  ScanLine,
  SlidersHorizontal,
  Sprout,
  Sun,
  TrendingUp,
  Warehouse,
  WifiOff,
  X,
} from "lucide-react";
import { InactivityGuard } from "@/components/auth/InactivityGuard";
import { SignOutModal } from "@/components/auth/SignOutModal";
import { AgriMotionBackground } from "@/components/common/AgriMotionBackground";
import { useApp } from "@/context/AppContext";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { NavTab } from "@/lib/types";
import { TopBar } from "./TopBar";

const DESKTOP_NAV_GROUPS: Array<{
  groupKey: "groupCore" | "groupIntelligence" | "groupMarketsOps";
  items: {
    id: NavTab;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}> = [
  {
    groupKey: "groupCore",
    items: [
      { id: "dashboard", icon: LayoutDashboard },
      { id: "scanner", icon: ScanLine },
    ],
  },
  {
    groupKey: "groupIntelligence",
    items: [
      { id: "suggestions", icon: Lightbulb },
      { id: "advisor", icon: SlidersHorizontal },
      { id: "chat", icon: MessageSquareText },
    ],
  },
  {
    groupKey: "groupMarketsOps",
    items: [
      { id: "market", icon: TrendingUp },
      { id: "storage", icon: Warehouse },
      { id: "history", icon: History },
    ],
  },
];

// Thumb-friendly primary tabs on mobile bottom navigation
const MOBILE_NAV_ITEMS: {
  id: NavTab;
  labelKey:
    | "mobileHome"
    | "mobileScanner"
    | "mobileSuggestions"
    | "mobileMandi"
    | "mobileStorage"
    | "mobileChat"
    | "mobileProfile";
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", labelKey: "mobileHome", icon: LayoutDashboard },
  { id: "scanner", labelKey: "mobileScanner", icon: ScanLine },
  { id: "suggestions", labelKey: "mobileSuggestions", icon: Lightbulb },
  { id: "market", labelKey: "mobileMandi", icon: TrendingUp },
  { id: "storage", labelKey: "mobileStorage", icon: Warehouse },
  { id: "chat", labelKey: "mobileChat", icon: MessageSquareText },
  { id: "history", labelKey: "mobileProfile", icon: History },
];

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeTab,
    setActiveTab,
    t,
    theme,
    toggleTheme,
    language,
    location,
    weather,
    activeCrop,
    savedScans,
    authUser,
    displayName,
    openSignOutModal,
    toast,
    clearError,
  } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const cropMetrics = computeCropStageMetrics(
    activeCrop.cropId,
    activeCrop.stageKey,
    activeCrop.sowingDate,
  );

  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => navigator.onLine,
    () => true
  );

  return (
    <MotionConfig reducedMotion="user">
    <div
      style={
        {
          "--sidebar-width": collapsed ? "76px" : "256px",
        } as React.CSSProperties
      }
      className="relative flex min-h-[100dvh] max-w-full overflow-x-hidden bg-[#E8F3EC] text-slate-900 dark:bg-[#070B0E] dark:text-slate-50"
    >
      <InactivityGuard />
      <SignOutModal />
      {/* Desktop Pinned Floating-Rail Sidebar (w-[256px] expanded / w-[76px] icon rail) */}
      <aside
        className={`fixed left-0 top-0 z-30 hidden h-[100dvh] md:flex md:flex-col md:border-r md:border-emerald-950/10 md:bg-white/90 md:text-slate-800 md:backdrop-blur-xl md:transition-[width] md:duration-200 md:ease-out dark:md:border-white/[0.08] dark:md:bg-[#0D131A]/95 dark:md:text-slate-100 ${
          collapsed ? "md:w-[76px]" : "md:w-[256px]"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-emerald-950/10 px-3.5 py-4 dark:border-white/[0.08]">
          <Link
            href="/dashboard"
            onClick={() => setActiveTab("dashboard")}
            className="group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-xl transition-opacity duration-200 hover:opacity-90"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#064E3B] to-[#10B981] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Sprout className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="whitespace-nowrap text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {t.appName}
                </p>
                <p className="whitespace-nowrap text-[11px] leading-tight text-slate-600 dark:text-slate-400">
                  {t.tagline}
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="shrink-0 rounded-lg p-1.5 text-slate-600 transition-colors duration-200 hover:bg-emerald-50/80 hover:text-[#064E3B] active:scale-95 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3.5" aria-label="Main navigation">
          {DESKTOP_NAV_GROUPS.map((group, groupIdx) => (
            <div key={group.groupKey} className="space-y-1">
              {!collapsed ? (
                <p className="px-3 pb-0.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {t.nav[group.groupKey]}
                </p>
              ) : (
                groupIdx > 0 && (
                  <div className="mx-3 my-1.5 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
                )
              )}
              {group.items.map(({ id, icon: Icon }) => {
                const active = activeTab === id;
                const badge =
                  id === "history" && savedScans.length > 0 ? savedScans.length : null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    title={collapsed ? t.nav[id] : undefined}
                    className={`relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors duration-200 active:scale-[0.98] ${
                      active
                        ? "text-white"
                        : "text-slate-700 hover:bg-emerald-50/80 hover:text-[#064E3B] dark:text-slate-200 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 flex items-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-[0_6px_18px_-6px_rgba(5,150,105,0.55)]"
                      >
                        <span className="ml-1 h-4 w-1 rounded-full bg-emerald-100/90" />
                      </motion.span>
                    )}
                    <Icon
                      className={`relative z-10 h-[18px] w-[18px] shrink-0 ${
                        active
                          ? "text-white"
                          : "text-emerald-700 dark:text-emerald-400"
                      }`}
                    />
                    {!collapsed && (
                      <span className="relative z-10 flex-1 truncate text-left">
                        {t.nav[id]}
                      </span>
                    )}
                    {!collapsed && badge !== null && (
                      <span
                        className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active
                            ? "bg-white/25 text-white"
                            : "bg-emerald-500/15 text-[#064E3B] dark:bg-emerald-400/20 dark:text-emerald-200"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Live Farm Pulse Card anchored at bottom of viewport */}
        {!collapsed ? (
          <div className="m-2.5 mt-auto shrink-0 rounded-2xl border border-emerald-950/10 bg-white/85 p-3 text-xs shadow-xs dark:border-white/[0.12] dark:bg-[#1A2430]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1 font-bold text-slate-900 dark:text-slate-50">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">{location.city}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/12 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                <CloudRain className="h-3 w-3" />
                {weather ? `${Math.round(weather.currentTemp)}°C · ${Math.round(weather.rainRiskPercent)}%` : "--°C"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className="mt-2.5 w-full rounded-xl border border-emerald-950/10 bg-emerald-50/70 p-2 text-left transition-colors hover:bg-emerald-100/70 dark:border-white/[0.08] dark:bg-[#111820] dark:hover:bg-white/[0.06]"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex min-w-0 items-center gap-1 text-[11px] font-bold text-[#064E3B] dark:text-emerald-300">
                  <Sprout className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span className="truncate">
                    {t.cropStage[`crop_${activeCrop.cropId}`]} · {t.cropStage[`stage_${cropMetrics.effectiveStage}`]}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400">
                  {cropMetrics.progressPercent}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-[width] duration-300"
                  style={{ width: `${cropMetrics.progressPercent}%` }}
                />
              </div>
            </button>

            <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-slate-200/80 pt-2 dark:border-white/[0.10]">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Light/Dark theme"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 transition-colors hover:bg-emerald-50 active:scale-[0.97] dark:border-white/[0.15] dark:bg-[#111820] dark:text-slate-200 dark:hover:bg-white/10"
              >
                {theme === "dark" ? (
                  <Moon className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Sun className="h-3 w-3 text-amber-500" />
                )}
                <span>
                  {theme === "dark" ? t.common.darkModeName : t.common.lightModeName} · {LANGUAGE_LABELS[language].code}
                </span>
              </button>

              {authUser && (
                <button
                  type="button"
                  onClick={openSignOutModal}
                  title={displayName}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 active:scale-[0.97] dark:border-white/[0.15] dark:bg-[#111820] dark:text-slate-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                >
                  <LogOut className="h-3 w-3" />
                  <span>{t.common.signOut}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="m-2.5 mt-auto flex shrink-0 flex-col items-center gap-2 border-t border-slate-200/80 pt-2.5 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "dark" ? t.common.darkModeName : t.common.lightModeName}
              aria-label="Toggle Light/Dark theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-950/10 bg-white/85 text-slate-700 transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10"
            >
              {theme === "dark" ? (
                <Moon className="h-4 w-4 text-emerald-400" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
            </button>
            {authUser && (
              <button
                type="button"
                onClick={openSignOutModal}
                title={t.common.signOut}
                aria-label={t.common.signOut}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-950/10 bg-white/85 text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area offset by pinned sidebar width */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-transparent md:pl-[var(--sidebar-width,256px)] md:transition-[padding-left] md:duration-200 md:ease-out">
        <AgriMotionBackground />
        {/* Offline / Weak-Signal Banner */}
        {!isOnline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-[#D97706] px-4 py-2 text-xs font-bold text-white shadow-xs"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>{t.common.offlineBanner}</span>
          </div>
        )}

        <TopBar />

        {/* Global Glassmorphic Toast Notification (top-center mobile, bottom-right desktop) */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              role={toast.type === "error" ? "alert" : "status"}
              className="fixed left-1/2 top-16 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:top-auto md:translate-x-0"
            >
              <div
                className={`flex items-start justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold shadow-[0_16px_40px_rgba(0,0,0,0.2)] ring-1 ring-inset backdrop-blur-2xl sm:text-sm ${
                  toast.type === "error"
                    ? "border border-red-300/60 bg-red-50/85 text-red-950 ring-white/40 dark:border-red-500/30 dark:bg-red-950/75 dark:text-red-100 dark:ring-white/10"
                    : toast.type === "success"
                      ? "border border-emerald-300/60 bg-white/85 text-[#064E3B] ring-white/50 dark:border-emerald-400/30 dark:bg-slate-900/80 dark:text-emerald-200 dark:ring-white/10"
                      : "border border-emerald-950/15 bg-white/85 text-slate-900 ring-white/50 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:ring-white/10"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {toast.type === "error" ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-400" />
                  ) : toast.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#064E3B] dark:text-emerald-400" />
                  )}
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  aria-label={t.common.dismiss}
                  className="rounded-full p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 active:scale-95 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="relative z-10 mx-auto w-full min-w-0 max-w-7xl flex-1 overflow-x-hidden bg-transparent px-4 pb-24 pt-4 sm:px-6 sm:pt-5 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation Dock (lightweight blur only on fixed nav bar) */}
      <nav
        className="fixed bottom-2.5 left-2 right-2 z-40 grid grid-cols-7 rounded-2xl border border-emerald-950/10 bg-white/95 px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_12px_32px_rgba(15,45,35,0.14)] backdrop-blur-md dark:border-white/[0.12] dark:bg-[#111820]/95 dark:shadow-[0_14px_34px_rgba(0,0,0,0.65)] md:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV_ITEMS.map(({ id, labelKey, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[9px] font-bold transition-colors duration-200 active:scale-[0.96] ${
                active
                  ? "text-[#064E3B] dark:text-emerald-300"
                  : "text-slate-600 hover:text-[#064E3B] dark:text-slate-400 dark:hover:text-emerald-300"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0.5 rounded-xl bg-emerald-500/15 ring-1 ring-emerald-500/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30"
                />
              )}
              <Icon
                className={`relative z-10 h-4 w-4 shrink-0 ${
                  active ? "text-[#10B981]" : "text-slate-500 dark:text-slate-400"
                }`}
              />
              <span className="relative z-10 max-w-full truncate px-0.5">
                {t.nav[labelKey]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
    </MotionConfig>
  );
}

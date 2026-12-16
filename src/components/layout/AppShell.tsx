"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  BookOpenText,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  History,
  Info,
  LayoutDashboard,
  LayoutGrid,
  Lightbulb,
  LogOut,
  MapPin,
  MessageSquareText,
  MonitorSmartphone,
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
import { UserAvatar } from "@/components/UserAvatar";
import { useApp } from "@/context/AppContext";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import { prewarmTabChunk } from "@/lib/prewarmTabs";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { NavTab } from "@/lib/types";
import { TopBar } from "./TopBar";

const QuickJumpPalette = dynamic(
  () =>
    import("@/components/QuickJumpPalette").then((m) => m.QuickJumpPalette),
  { ssr: false }
);

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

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
      { id: "khata", icon: BookOpenText },
      { id: "storage", icon: Warehouse },
      { id: "history", icon: History },
    ],
  },
];

// Native 5-tab Floating Bottom Navigation Dock (< md)
const MOBILE_DOCK_TABS: Array<{
  id: "dashboard" | "scanner" | "chat" | "market" | "more";
  labelKey: "mobileHome" | "mobileScanner" | "mobileChat" | "mobileMandi" | "mobileMore";
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", labelKey: "mobileHome", icon: LayoutDashboard },
  { id: "scanner", labelKey: "mobileScanner", icon: ScanLine },
  { id: "chat", labelKey: "mobileChat", icon: MessageSquareText },
  { id: "market", labelKey: "mobileMandi", icon: TrendingUp },
  { id: "more", labelKey: "mobileMore", icon: LayoutGrid },
];

const MORE_SHEET_TABS: ReadonlySet<NavTab> = new Set([
  "suggestions",
  "khata",
  "advisor",
  "storage",
  "history",
]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const isClient = useIsClient();
  const {
    activeTab,
    setActiveTab,
    t,
    theme,
    toggleTheme,
    language,
    setLanguage,
    location,
    weather,
    activeCrop,
    savedScans,
    authUser,
    displayName,
    avatarUrl,
    openSignOutModal,
    signOut,
    isSigningOut,
    toast,
    clearError,
    isOnline,
  } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileKeyboardOpen, setMobileKeyboardOpen] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);

  // Global Ctrl+K / Cmd+K Quick Jump listener + custom event trigger from TopBar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
      }
    };
    const handleCustomOpen = () => setQuickJumpOpen(true);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("smartagri:open-quick-jump", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("smartagri:open-quick-jump", handleCustomOpen);
    };
  }, []);

  // Lock body scroll & close More sheet on Escape
  useEffect(() => {
    if (!moreOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [moreOpen]);

  // Smoothly hide/compact the floating mobile bottom dock when keyboard is active (especially in chat)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let baselineHeight = window.visualViewport?.height ?? window.innerHeight;

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileKeyboardOpen(false);
        return;
      }
      const vh = window.visualViewport?.height ?? window.innerHeight;
      if (vh > baselineHeight) baselineHeight = vh;
      const heightDropped = baselineHeight - vh > 140;
      setMobileKeyboardOpen(heightDropped);
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (window.innerWidth >= 768) return;
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const tag = el.tagName;
      if (tag === "TEXTAREA") {
        setMobileKeyboardOpen(true);
      } else if (tag === "INPUT") {
        const inputType = (el as HTMLInputElement).type;
        if (
          inputType !== "checkbox" &&
          inputType !== "radio" &&
          inputType !== "button" &&
          inputType !== "submit" &&
          inputType !== "date"
        ) {
          setMobileKeyboardOpen(true);
        }
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        const activeEl = document.activeElement as HTMLElement | null;
        const stillTextInput =
          activeEl &&
          (activeEl.tagName === "TEXTAREA" ||
            (activeEl.tagName === "INPUT" &&
              !["checkbox", "radio", "button", "submit", "date"].includes(
                (activeEl as HTMLInputElement).type
              )));
        if (!stillTextInput) {
          setMobileKeyboardOpen(false);
        }
      }, 120);
    };

    window.visualViewport?.addEventListener("resize", handleResize);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      window.visualViewport?.removeEventListener("resize", handleResize);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  const cropMetrics = computeCropStageMetrics(
    activeCrop.cropId,
    activeCrop.stageKey,
    activeCrop.sowingDate
  );

  const navigateAndCloseMore = (tab: NavTab, scrollToId?: string) => {
    setMoreOpen(false);
    setActiveTab(tab);
    if (scrollToId) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollToId);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 360);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={
          {
            "--sidebar-width": collapsed ? "76px" : "256px",
          } as React.CSSProperties
        }
        className="fixed inset-0 flex h-[100dvh] w-full max-w-full overflow-hidden bg-[#F5F6F1] text-[#142119] transition-colors duration-300 dark:bg-[#080D0A] dark:text-[#F2F7F4]"
      >
        <InactivityGuard />
        <SignOutModal />

        {/* Desktop Pinned Floating-Rail Sidebar (w-[256px] expanded / w-[76px] icon rail) */}
        <aside
          className={`fixed left-0 top-0 z-30 hidden h-full md:flex md:flex-col md:border-r md:border-stone-200/90 md:bg-white/97 md:text-[#142119] md:transition-[width,background-color] md:duration-200 md:ease-out dark:md:border-emerald-200/[0.10] dark:md:bg-[#101813]/98 dark:md:text-[#F2F7F4] ${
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
                <div className="min-w-0 pr-3">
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

          <nav
            className="flex-1 space-y-4 overflow-y-auto overscroll-y-contain px-2.5 py-3.5"
            aria-label="Main navigation"
          >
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
                    id === "history" && savedScans.length > 0
                      ? savedScans.length
                      : null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      onPointerEnter={() => prewarmTabChunk(id)}
                      onFocus={() => prewarmTabChunk(id)}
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
                          className="absolute inset-0 flex items-center rounded-xl bg-gradient-to-r from-[#15803D] to-[#166534] shadow-[0_6px_18px_-6px_rgba(21,128,61,0.45)] dark:from-[#22C55E] dark:to-[#16A34A] dark:shadow-[0_6px_18px_-6px_rgba(34,197,94,0.35)]"
                        >
                          <span className="ml-1 h-4 w-1 rounded-full bg-white/85 dark:bg-[#080D0A]/70" />
                        </motion.span>
                      )}
                      <Icon
                        className={`relative z-10 h-[18px] w-[18px] shrink-0 ${
                          active
                            ? "text-white dark:text-[#080D0A]"
                            : "text-[#15803D] dark:text-[#22C55E]"
                        }`}
                      />
                      {!collapsed && (
                        <span
                          className={`relative z-10 flex-1 truncate text-left ${
                            active ? "dark:text-[#080D0A] dark:font-bold" : ""
                          }`}
                        >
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
            <div className="m-2.5 mt-auto shrink-0 rounded-2xl border border-emerald-950/10 bg-white/85 p-3 text-xs shadow-xs dark:border-white/[0.12] dark:bg-[#17231C]">
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className="mb-2.5 flex w-full items-center gap-2 rounded-xl border border-emerald-950/10 bg-white/80 p-1.5 text-left transition-colors hover:border-emerald-500/40 hover:bg-emerald-50/70 dark:border-white/[0.1] dark:bg-[#101813] dark:hover:bg-white/[0.06]"
              >
                <UserAvatar
                  name={displayName}
                  email={authUser?.email}
                  avatarUrl={avatarUrl}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-extrabold text-slate-900 dark:text-slate-50">
                    {displayName}
                  </p>
                  <p className="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {t.nav.history}
                  </p>
                </div>
              </button>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-1 font-bold text-slate-900 dark:text-slate-50">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="truncate">{location.city}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/12 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                  <CloudRain className="h-3 w-3" />
                  {weather
                    ? `${Math.round(weather.currentTemp)}°C · ${Math.round(weather.rainRiskPercent)}%`
                    : "--°C"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className="mt-2.5 w-full rounded-xl border border-emerald-950/10 bg-emerald-50/70 p-2 text-left transition-colors hover:bg-emerald-100/70 dark:border-white/[0.08] dark:bg-[#101813] dark:hover:bg-white/[0.06]"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex min-w-0 items-center gap-1 text-[11px] font-bold text-[#064E3B] dark:text-emerald-300">
                    <Sprout className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    <span className="truncate">
                      {t.cropStage[`crop_${activeCrop.cropId}`]} ·{" "}
                      {t.cropStage[`stage_${cropMetrics.effectiveStage}`]}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400">
                    {cropMetrics.progressPercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/10 dark:bg-white/10">
                  <div
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-transform duration-300 ease-[var(--ease-buttery)]"
                    style={{
                      transform: `scaleX(${Math.max(0, Math.min(100, cropMetrics.progressPercent)) / 100})`,
                    }}
                  />
                </div>
              </button>

              <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-slate-200/80 pt-2 dark:border-white/[0.10]">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle Light/Dark theme"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 transition-colors hover:bg-emerald-50 active:scale-[0.97] dark:border-white/[0.15] dark:bg-[#101813] dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {theme === "dark" ? (
                    <Moon className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Sun className="h-3 w-3 text-amber-500" />
                  )}
                  <span>
                    {theme === "dark"
                      ? t.common.darkModeName
                      : t.common.lightModeName}{" "}
                    · {LANGUAGE_LABELS[language].code}
                  </span>
                </button>

                {authUser && (
                  <button
                    type="button"
                    onClick={openSignOutModal}
                    title={displayName}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 active:scale-[0.97] dark:border-white/[0.15] dark:bg-[#101813] dark:text-slate-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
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
                onClick={() => setActiveTab("history")}
                title={displayName}
                aria-label={displayName}
                className="rounded-full transition-transform hover:scale-105"
              >
                <UserAvatar
                  name={displayName}
                  email={authUser?.email}
                  avatarUrl={avatarUrl}
                  size="sm"
                />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === "dark"
                    ? t.common.darkModeName
                    : t.common.lightModeName
                }
                aria-label="Toggle Light/Dark theme"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-950/10 bg-white/85 text-slate-700 transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-slate-200 dark:hover:bg-white/10"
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
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-950/10 bg-white/85 text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-slate-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </aside>

        <AgriMotionBackground />

        {/* Main Scrollable Foreground Column (isolated from mobile URL-bar resize) */}
        <div className="relative z-10 flex h-full min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain bg-transparent [-webkit-overflow-scrolling:touch] md:pl-[var(--sidebar-width,256px)] md:transition-[padding-left] md:duration-200 md:ease-out">
          {/* Offline Field Snapshot Banner */}
          {!isOnline && (
            <div className="flex justify-center px-4 pt-2.5">
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-1.5 text-xs font-bold text-amber-900 shadow-xs backdrop-blur-md dark:bg-amber-950/60 dark:text-amber-200"
              >
                <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{t.common.offlineSnapshotBanner}</span>
              </div>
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
                  className={`flex items-start justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold shadow-[0_16px_40px_rgba(0,0,0,0.2)] ring-1 ring-inset backdrop-blur-md sm:text-sm ${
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

          <main
            className={`relative z-10 mx-auto w-full min-w-0 max-w-7xl flex-1 bg-transparent px-3.5 pt-3.5 sm:px-6 sm:pt-5 ${
              activeTab === "chat" ? "pb-20 md:pb-4" : "pb-32 md:pb-8"
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Native 5-Tab Floating Bottom Navigation Dock (< md) */}
        <nav
          aria-label="Mobile navigation"
          className={`fixed bottom-3 left-3 right-3 z-40 grid grid-cols-5 rounded-[24px] border border-slate-200/80 bg-white/97 px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.22)] transition-[transform,opacity] duration-200 dark:border-white/12 dark:bg-[#101813]/98 dark:shadow-[0_14px_34px_rgba(0,0,0,0.65)] md:hidden ${
            mobileKeyboardOpen
              ? "pointer-events-none translate-y-24 opacity-0"
              : "translate-y-0 opacity-100"
          }`}
        >
          {MOBILE_DOCK_TABS.map(({ id, labelKey, icon: Icon }) => {
            const active =
              id === "more"
                ? moreOpen || MORE_SHEET_TABS.has(activeTab)
                : !moreOpen && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onPointerEnter={() => {
                  if (id !== "more") prewarmTabChunk(id);
                }}
                onFocus={() => {
                  if (id !== "more") prewarmTabChunk(id);
                }}
                onClick={() => {
                  if (id === "more") {
                    setMoreOpen((prev) => !prev);
                  } else {
                    setMoreOpen(false);
                    setActiveTab(id);
                  }
                }}
                className={`relative flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 py-1 text-[10px] font-bold transition-colors duration-200 active:scale-[0.96] ${
                  active
                    ? "text-[#064E3B] dark:text-emerald-300"
                    : "text-slate-600 hover:text-[#064E3B] dark:text-slate-400 dark:hover:text-emerald-300"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0.5 rounded-[18px] bg-emerald-500/15 ring-1 ring-emerald-500/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30"
                  />
                )}
                <Icon
                  className={`relative z-10 h-[18px] w-[18px] shrink-0 ${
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

        {/* Expanded Scrollable "More" Options Bottom Sheet (< md) */}
        {isClient &&
          moreOpen &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t.nav.moreToolsTitle}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 z-[105] flex items-end justify-center bg-black/60 backdrop-blur-xs md:hidden"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="animate-sheet-rise flex max-h-[82dvh] w-full flex-col rounded-t-[28px] border-t border-emerald-950/15 bg-white text-slate-900 shadow-2xl dark:border-white/[0.14] dark:bg-[#101813] dark:text-slate-50"
              >
                {/* Drag Handle + Header */}
                <div className="shrink-0 px-5 pt-3 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
                  <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-50">
                        {t.nav.moreToolsTitle}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {displayName} • {location.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMoreOpen(false)}
                      aria-label={t.common.dismiss}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-[#17231C] dark:text-slate-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Tools Grid + Preferences + Account */}
                <div className="agri-thin-scrollbar flex-1 space-y-4 overflow-y-auto overscroll-y-contain p-4 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        key: "suggestions",
                        title: t.nav.suggestions,
                        desc: t.nav.moreSuggestionsDesc,
                        icon: Lightbulb,
                        tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                        active: activeTab === "suggestions",
                        onClick: () => navigateAndCloseMore("suggestions"),
                      },
                      {
                        key: "khata",
                        title: t.nav.khata,
                        desc: t.nav.moreKhataDesc,
                        icon: BookOpenText,
                        tone: "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300",
                        active: activeTab === "khata",
                        onClick: () => navigateAndCloseMore("khata"),
                      },
                      {
                        key: "advisor",
                        title: t.nav.advisor,
                        desc: t.nav.moreAdvisorDesc,
                        icon: SlidersHorizontal,
                        tone: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
                        active: activeTab === "advisor",
                        onClick: () => navigateAndCloseMore("advisor"),
                      },
                      {
                        key: "storage",
                        title: t.nav.storage,
                        desc: t.nav.moreStorageDesc,
                        icon: Warehouse,
                        tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                        active: activeTab === "storage",
                        onClick: () => navigateAndCloseMore("storage"),
                      },
                      {
                        key: "dosage",
                        title: t.dosageCalc.title,
                        desc: t.nav.moreDosageDesc,
                        icon: Calculator,
                        tone: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
                        active: false,
                        onClick: () =>
                          navigateAndCloseMore("advisor", "dosage-calculator-section"),
                      },
                      {
                        key: "history",
                        title: t.nav.history,
                        desc: t.nav.moreHistoryDesc,
                        icon: History,
                        tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                        active: activeTab === "history",
                        onClick: () => navigateAndCloseMore("history"),
                      },
                    ].map((card) => {
                      const CardIcon = card.icon;
                      return (
                        <button
                          key={card.key}
                          type="button"
                          onClick={card.onClick}
                          className={`flex flex-col items-start justify-between gap-2 rounded-2xl border p-3.5 text-left transition-colors active:scale-[0.98] ${
                            card.active
                              ? "border-emerald-500/50 bg-emerald-50/90 dark:border-emerald-400/40 dark:bg-emerald-950/40"
                              : "border-slate-200/80 bg-slate-50/80 hover:bg-emerald-50/50 dark:border-white/[0.12] dark:bg-[#17231C]"
                          }`}
                        >
                          <span
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}
                          >
                            <CardIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 w-full">
                            <p className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-50">
                              {card.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
                              {card.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Preferences Row: Theme + Language */}
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3.5 dark:border-white/[0.12] dark:bg-[#17231C]">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t.nav.quickPreferencesLabel}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-800 dark:border-white/12 dark:bg-[#101813] dark:text-slate-100"
                      >
                        {theme === "dark" ? (
                          <Moon className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Sun className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        <span>
                          {theme === "dark"
                            ? t.common.darkModeName
                            : t.common.lightModeName}
                        </span>
                      </button>

                      <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 dark:border-white/12 dark:bg-[#101813]">
                        {(["en", "hi", "bn"] as const).map((code) => {
                          const active = language === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => setLanguage(code)}
                              className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors ${
                                active
                                  ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                                  : "text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              {LANGUAGE_LABELS[code].native}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Account Actions */}
                  {authUser && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={isSigningOut}
                        onClick={() => {
                          setMoreOpen(false);
                          void signOut("local");
                        }}
                        className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs disabled:opacity-60"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{t.common.signOut}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSigningOut}
                        onClick={() => {
                          setMoreOpen(false);
                          void signOut("global");
                        }}
                        className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-700 disabled:opacity-50 dark:text-rose-300"
                      >
                        <MonitorSmartphone className="h-4 w-4" />
                        <span>{t.auth.signOutAllDevicesBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
      {quickJumpOpen && (
        <QuickJumpPalette
          open={quickJumpOpen}
          onClose={() => setQuickJumpOpen(false)}
        />
      )}
    </MotionConfig>
  );
}

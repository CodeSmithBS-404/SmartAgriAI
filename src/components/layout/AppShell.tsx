"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  Info,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  ScanLine,
  SlidersHorizontal,
  Sprout,
  TrendingUp,
  Warehouse,
  WifiOff,
  X,
} from "lucide-react";
import { InactivityGuard } from "@/components/auth/InactivityGuard";
import { AgriMotionBackground } from "@/components/common/AgriMotionBackground";
import { useApp } from "@/context/AppContext";
import type { NavTab } from "@/lib/types";
import { TopBar } from "./TopBar";

const DESKTOP_NAV_ITEMS: {
  id: NavTab;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", icon: LayoutDashboard },
  { id: "scanner", icon: ScanLine },
  { id: "advisor", icon: SlidersHorizontal },
  { id: "chat", icon: MessageSquareText },
  { id: "market", icon: TrendingUp },
  { id: "storage", icon: Warehouse },
  { id: "history", icon: History },
];

// Thumb-friendly primary tabs on mobile bottom navigation
const MOBILE_NAV_ITEMS: {
  id: NavTab;
  labelKey:
    | "mobileHome"
    | "mobileScanner"
    | "mobileMandi"
    | "mobileStorage"
    | "mobileChat"
    | "mobileProfile";
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", labelKey: "mobileHome", icon: LayoutDashboard },
  { id: "scanner", labelKey: "mobileScanner", icon: ScanLine },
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
    farmProfile,
    savedScans,
    authUser,
    displayName,
    signOut,
    toast,
    clearError,
  } = useApp();
  const [collapsed, setCollapsed] = useState(false);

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
          "--sidebar-width": collapsed ? "80px" : "256px",
        } as React.CSSProperties
      }
      className="relative flex min-h-[100dvh] max-w-full overflow-x-hidden bg-[#E8F3EC] text-slate-900 dark:bg-[#050C09] dark:text-slate-50"
    >
      <InactivityGuard />
      {/* Desktop Collapsible Sidebar — Frosted Sage-Pearl / Obsidian Glass */}
      <aside
        className={`relative z-20 hidden md:flex md:flex-col md:border-r md:border-emerald-950/10 md:bg-white/65 md:text-slate-800 md:backdrop-blur-2xl md:backdrop-saturate-[180%] md:shadow-[inset_-1px_0_0_0_rgba(255,255,255,0.6)] md:transition-all md:duration-300 md:ease-[var(--ease-spring)] dark:md:border-white/10 dark:md:bg-slate-950/65 dark:md:text-slate-100 dark:md:shadow-none ${
          collapsed ? "md:w-20" : "md:w-64"
        }`}
      >
        <div className="flex items-center justify-between border-b border-emerald-950/10 px-4 py-4 dark:border-white/10">
          <Link
            href="/dashboard"
            onClick={() => setActiveTab("dashboard")}
            className="group flex cursor-pointer items-center gap-3 overflow-hidden rounded-xl transition duration-300 hover:opacity-90"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#064E3B] to-[#10B981] text-white shadow-sm transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-105">
              <Sprout className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {t.appName}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-emerald-200/75">
                  {t.tagline}
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-slate-500 transition-all duration-200 hover:bg-emerald-950/8 hover:text-[#064E3B] active:scale-95 dark:text-emerald-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Main navigation">
          {DESKTOP_NAV_ITEMS.map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            const badge =
              id === "history" && savedScans.length > 0 ? savedScans.length : null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                title={collapsed ? t.nav[id] : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ease-[var(--ease-spring)] active:scale-[0.97] ${
                  active
                    ? "text-white"
                    : "text-slate-700 hover:bg-emerald-950/[0.06] hover:text-[#064E3B] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-600/95 via-emerald-600/90 to-teal-600/95 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_8px_20px_-6px_rgba(16,185,129,0.45)] dark:from-emerald-500/85 dark:to-teal-600/85"
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 shrink-0 transition-transform duration-200 ${
                    active ? "text-white" : "text-emerald-700 dark:text-emerald-400"
                  }`}
                />
                {!collapsed && (
                  <span className="relative z-10 flex-1 truncate text-left">
                    {t.nav[id]}
                  </span>
                )}
                {!collapsed && badge !== null && (
                  <span
                    className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-bold ${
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
        </nav>

        {/* Sidebar Farm Summary & Sign Out */}
        {!collapsed && (
          <div className="m-3 rounded-2xl border border-emerald-950/10 bg-white/55 p-3.5 text-xs backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.75)] dark:border-white/12 dark:bg-white/[0.06] dark:shadow-none">
            <p className="truncate font-bold text-slate-900 dark:text-white">
              {farmProfile.farmName}
            </p>
            <p className="mt-0.5 truncate text-slate-600 dark:text-emerald-100/85">
              {farmProfile.primaryCrop} • {farmProfile.acreage} {t.common.acreShort}
            </p>
            <p className="mt-2 inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#064E3B] ring-1 ring-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-200 dark:ring-emerald-400/25">
              {farmProfile.soilType}
            </p>
            {authUser && (
              <div className="mt-3 flex items-center justify-between border-t border-emerald-950/10 pt-2.5 dark:border-white/15">
                <span className="max-w-[125px] truncate text-[11px] font-semibold text-slate-700 dark:text-emerald-100">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-950/10 bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-all hover:bg-emerald-50 active:scale-[0.97] dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                >
                  <LogOut className="h-3 w-3" />
                  {t.common.signOut}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-transparent">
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

        <main className="relative z-10 mx-auto w-full min-w-0 max-w-7xl flex-1 overflow-x-hidden bg-transparent px-4 pb-28 pt-4 sm:px-6 sm:pt-5 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Floating Frosted-Glass Bottom Navigation Dock */}
      <nav
        className="fixed bottom-2.5 left-3 right-3 z-40 grid grid-cols-6 rounded-2xl border border-white/75 bg-white/68 px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85),0_12px_32px_rgba(15,45,35,0.14)] backdrop-blur-2xl backdrop-saturate-[180%] dark:border-white/12 dark:bg-slate-900/65 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_14px_34px_rgba(0,0,0,0.55)] md:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV_ITEMS.map(({ id, labelKey, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition-all duration-200 active:scale-[0.96] ${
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
                className={`relative z-10 h-5 w-5 ${
                  active ? "text-[#10B981]" : "text-slate-500 dark:text-slate-400"
                }`}
              />
              <span className="relative z-10 truncate">{t.nav[labelKey]}</span>
            </button>
          );
        })}
      </nav>
    </div>
    </MotionConfig>
  );
}

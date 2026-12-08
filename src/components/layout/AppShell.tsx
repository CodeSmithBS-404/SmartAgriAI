"use client";

import React, { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  WifiOff,
  X,
} from "lucide-react";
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
  { id: "history", icon: History },
];

// 5 thumb-friendly primary tabs on mobile bottom navigation
const MOBILE_NAV_ITEMS: {
  id: NavTab;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { id: "scanner", shortLabel: "Scanner", icon: ScanLine },
  { id: "market", shortLabel: "Mandi", icon: TrendingUp },
  { id: "chat", shortLabel: "AI Chat", icon: MessageSquareText },
  { id: "history", shortLabel: "Profile", icon: History },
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
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col md:border-r md:border-emerald-950/20 md:bg-[#064E3B] md:text-white md:transition-all md:duration-200 ${
          collapsed ? "md:w-20" : "md:w-64"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-base font-extrabold tracking-tight text-white">
                  {t.appName}
                </p>
                <p className="truncate text-xs text-emerald-200/80">
                  {t.tagline}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-emerald-200 transition hover:bg-white/10 hover:text-white"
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
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-white text-[#064E3B] shadow-sm"
                    : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    active ? "text-[#064E3B]" : "text-[#10B981]"
                  }`}
                />
                {!collapsed && (
                  <span className="flex-1 truncate text-left">{t.nav[id]}</span>
                )}
                {!collapsed && badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-emerald-100 text-[#064E3B]"
                        : "bg-white/15 text-white"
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
          <div className="m-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-xs backdrop-blur-xs">
            <p className="truncate font-bold text-white">
              {farmProfile.farmName}
            </p>
            <p className="mt-0.5 truncate text-emerald-100/85">
              {farmProfile.primaryCrop} • {farmProfile.acreage} ac
            </p>
            <p className="mt-2 inline-flex rounded-md bg-[#10B981]/25 px-2 py-0.5 text-[11px] font-semibold text-emerald-100">
              {farmProfile.soilType}
            </p>
            {authUser && (
              <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5">
                <span className="max-w-[125px] truncate text-[11px] font-semibold text-emerald-100">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                >
                  <LogOut className="h-3 w-3" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Offline / Weak-Signal Banner */}
        {!isOnline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-[#D97706] px-4 py-2 text-xs font-bold text-white shadow-xs"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>You are offline — showing last cached data</span>
          </div>
        )}

        <TopBar />

        {/* Top-Right Floating Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role={toast.type === "error" ? "alert" : "status"}
              className="fixed right-4 top-16 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6"
            >
              <div
                className={`flex items-start justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold shadow-lg ring-1 sm:text-sm ${
                  toast.type === "error"
                    ? "bg-red-50 text-red-900 ring-red-200"
                    : toast.type === "success"
                      ? "bg-emerald-50 text-[#064E3B] ring-emerald-200"
                      : "bg-white text-slate-800 ring-slate-200"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {toast.type === "error" ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  ) : toast.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#064E3B]" />
                  )}
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-5 sm:px-6 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation (5 Thumb-Friendly Tabs) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-1.5 py-1.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur-md md:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV_ITEMS.map(({ id, shortLabel, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-bold transition ${
                active
                  ? "bg-emerald-50 text-[#064E3B]"
                  : "text-slate-500 hover:text-[#064E3B]"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  active ? "text-[#10B981]" : "text-slate-400"
                }`}
              />
              <span className="truncate">{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

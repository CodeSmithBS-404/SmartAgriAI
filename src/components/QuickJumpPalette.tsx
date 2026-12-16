"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BookOpenText,
  Calculator,
  Camera,
  CornerDownLeft,
  Globe,
  History,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  MessageSquareText,
  Moon,
  Search,
  SlidersHorizontal,
  Sprout,
  Sun,
  TrendingUp,
  Warehouse,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { rankFuzzyItems } from "@/lib/dsa/fuzzySearch";
import {
  getCropSuggestions,
  getLocationSuggestions,
} from "@/lib/searchCatalog";

interface QuickJumpItem {
  id: string;
  group: "modules" | "actions" | "mandi";
  title: string;
  subtitle: string;
  badge?: string;
  Icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface QuickJumpPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function QuickJumpPalette({ open, onClose }: QuickJumpPaletteProps) {
  const {
    t,
    theme,
    toggleTheme,
    language,
    setLanguage,
    setActiveTab,
    triggerNewScan,
    fetchMandiPrices,
  } = useApp();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setQuery("");
      setActiveIndex(0);
      inputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  const items = useMemo<QuickJumpItem[]>(() => {
    const q = query.trim().toLowerCase();

    const modules: QuickJumpItem[] = [
      {
        id: "mod-dashboard",
        group: "modules",
        title: t.nav.dashboard,
        subtitle: "Overview, crop stage, 24h spray window & pest radar",
        Icon: LayoutDashboard,
        onSelect: () => setActiveTab("dashboard"),
      },
      {
        id: "mod-scanner",
        group: "modules",
        title: t.nav.scanner,
        subtitle: "AI leaf disease vision & Cloudinary scan history",
        Icon: Camera,
        onSelect: () => setActiveTab("scanner"),
      },
      {
        id: "mod-chat",
        group: "modules",
        title: t.nav.chat,
        subtitle: "Multilingual AI farming assistant",
        Icon: MessageSquareText,
        onSelect: () => setActiveTab("chat"),
      },
      {
        id: "mod-suggestions",
        group: "modules",
        title: t.nav.suggestions,
        subtitle: "Variety radar & cross-location rate matrix",
        Icon: Lightbulb,
        onSelect: () => setActiveTab("suggestions"),
      },
      {
        id: "mod-market",
        group: "modules",
        title: t.nav.market,
        subtitle: "Live AGMARKNET mandi rates, MSP & net profit",
        Icon: TrendingUp,
        onSelect: () => setActiveTab("market"),
      },
      {
        id: "mod-khata",
        group: "modules",
        title: t.nav.khata,
        subtitle: "Season expense & harvest sale P&L ledger",
        Icon: BookOpenText,
        onSelect: () => setActiveTab("khata"),
      },
      {
        id: "mod-advisor",
        group: "modules",
        title: t.nav.advisor,
        subtitle: "Soil NPK advisor & Acre/Bigha dosage calculator",
        Icon: SlidersHorizontal,
        onSelect: () => setActiveTab("advisor"),
      },
      {
        id: "mod-storage",
        group: "modules",
        title: t.nav.storage,
        subtitle: "Sell now vs store AI & nearby cold storages",
        Icon: Warehouse,
        onSelect: () => setActiveTab("storage"),
      },
      {
        id: "mod-history",
        group: "modules",
        title: t.nav.history,
        subtitle: "Profile, crop setup & saved cloud records",
        Icon: History,
        onSelect: () => setActiveTab("history"),
      },
    ];

    const actions: QuickJumpItem[] = [
      {
        id: "act-scan",
        group: "actions",
        title: t.scanner.newScanBtn,
        subtitle: "Open Leaf Scanner camera or upload",
        badge: "Action",
        Icon: Camera,
        onSelect: () => {
          triggerNewScan();
          setActiveTab("scanner");
        },
      },
      {
        id: "act-khata",
        group: "actions",
        title: t.khata.title,
        subtitle: "Log a seasonal farm expense or harvest sale",
        badge: "Action",
        Icon: BookOpenText,
        onSelect: () => setActiveTab("khata"),
      },
      {
        id: "act-dosage",
        group: "actions",
        title: t.dosageCalc.title,
        subtitle: "Open Acre / Bigha Urea-DAP-MOP calculator",
        badge: "Action",
        Icon: Calculator,
        onSelect: () => {
          setActiveTab("advisor");
          window.setTimeout(() => {
            document
              .getElementById("dosage-calculator-section")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 260);
        },
      },
      {
        id: "act-theme",
        group: "actions",
        title: theme === "dark" ? t.common.switchToLight : t.common.switchToDark,
        subtitle: "Toggle Light / Dark theme",
        badge: "Theme",
        Icon: theme === "dark" ? Sun : Moon,
        onSelect: () => toggleTheme(),
      },
      {
        id: "act-lang",
        group: "actions",
        title: `Switch Language (${
          language === "en" ? "हिन्दी" : language === "hi" ? "বাংলা" : "English"
        })`,
        subtitle: "Cycle EN -> HI -> BN",
        badge: "Lang",
        Icon: Globe,
        onSelect: () =>
          setLanguage(
            language === "en" ? "hi" : language === "hi" ? "bn" : "en"
          ),
      },
    ];

    const cropItems: QuickJumpItem[] = getCropSuggestions(q, 4).map((c) => ({
      id: `jump-${c.id}`,
      group: "mandi",
      title: `Mandi: ${c.label}`,
      subtitle: c.subtitle || "Filter Mandi & Profit prices",
      badge: c.badge,
      Icon: Sprout,
      onSelect: () => {
        setActiveTab("market");
        void fetchMandiPrices(
          {
            state: "",
            district: "",
            market: "",
            commodity: c.value.split(" ")[0],
          },
          true,
          true
        );
      },
    }));

    const locationItems: QuickJumpItem[] = getLocationSuggestions(q, 4).map(
      (loc) => ({
        id: `jump-${loc.id}`,
        group: "mandi",
        title: `Mandi: ${loc.label}`,
        subtitle: `Auto-sync ${loc.state}`,
        badge: loc.state,
        Icon: MapPin,
        onSelect: () => {
          setActiveTab("market");
          void fetchMandiPrices(
            {
              state: loc.state || "",
              district: loc.value,
              market: "",
              commodity: "",
            },
            true,
            true
          );
        },
      })
    );

    const all = [...actions, ...modules, ...locationItems, ...cropItems];
    if (!q) {
      return [
        ...modules.slice(0, 5),
        ...actions.slice(0, 4),
        ...locationItems.slice(0, 2),
        ...cropItems.slice(0, 2),
      ];
    }

    return rankFuzzyItems(
      all,
      q,
      (item) => [item.title, item.subtitle, item.badge ?? ""],
      14
    ).map((r) => r.item);
  }, [
    fetchMandiPrices,
    language,
    query,
    setActiveTab,
    setLanguage,
    t,
    theme,
    toggleTheme,
    triggerNewScan,
  ]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (items.length > 0) {
          setActiveIndex((prev) => (prev + 1) % items.length);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (items.length > 0) {
          setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
        }
      } else if (e.key === "Enter") {
        if (items[activeIndex]) {
          e.preventDefault();
          items[activeIndex].onSelect();
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, items, onClose, open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-start justify-center bg-black/55 px-3 pt-16 backdrop-blur-xs sm:pt-24"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-glass-modal flex max-h-[75dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-emerald-950/15 bg-white shadow-2xl dark:border-white/[0.15] dark:bg-[#101813]"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/80 px-4 py-3 dark:border-white/[0.1]">
          <Search className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to module, Mandi crop, city, or action..."
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-50 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.dismiss}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#17231C] dark:text-slate-300"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="agri-thin-scrollbar flex-1 space-y-1 overflow-y-auto p-2.5">
          {items.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
              No matching modules, crops, or locations.
            </p>
          ) : (
            items.map((item, idx) => {
              const active = idx === activeIndex;
              const ItemIcon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.onSelect();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-emerald-50 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-200"
                      : "text-slate-800 hover:bg-slate-100/70 dark:text-slate-100 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <ItemIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.badge && (
                      <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-[#17231C] dark:text-slate-300">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <CornerDownLeft className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/80 px-4 py-2 text-[10px] font-semibold text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
          <span>↑/↓ navigate · Enter select · Esc close</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>,
    document.body
  );
}

"use client";

import React, { memo, useMemo, useState } from "react";
import {
  ArrowRight,
  CloudRain,
  ScanLine,
  Sparkles,
  Sprout,
  TrendingUp,
  Warehouse,
  Wind,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import type { NavTab } from "@/lib/types";

type SuggestionTab = "all" | "cropSpray" | "mandiProfit" | "storageHealth";

interface SuggestionItem {
  id: string;
  title: string;
  desc: string;
  ctaLabel: string;
  targetTab: NavTab;
  priority?: boolean;
  tone: "emerald" | "amber" | "sky" | "rose";
  Icon: React.ComponentType<{ className?: string }>;
}

function fmt(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template,
  );
}

export const SmartSuggestionsCard = memo(function SmartSuggestionsCard() {
  const {
    t,
    weather,
    activeCrop,
    mandiData,
    priceUnit,
    savedScans,
    setActiveTab,
  } = useApp();

  const [tab, setTab] = useState<SuggestionTab>("all");

  const cropName = t.cropStage[`crop_${activeCrop.cropId}`];
  const metrics = useMemo(
    () =>
      computeCropStageMetrics(
        activeCrop.cropId,
        activeCrop.stageKey,
        activeCrop.sowingDate,
      ),
    [activeCrop.cropId, activeCrop.sowingDate, activeCrop.stageKey],
  );
  const stageName = t.cropStage[`stage_${metrics.effectiveStage}`];
  const stageAction = t.cropStage[`action_${metrics.effectiveStage}`];

  const topMandiRecord = useMemo(() => {
    const records = mandiData?.records ?? [];
    if (records.length === 0) return null;
    let best = records[0];
    for (const r of records) {
      if (r.modalPrice > best.modalPrice) best = r;
    }
    return best;
  }, [mandiData?.records]);

  const suggestions = useMemo(() => {
    const rain = weather?.rainRiskPercent ?? 20;
    const wind = weather?.windKmh ?? 9;
    const temp = weather?.currentTemp ?? 26;
    const hum = weather?.humidity ?? 65;
    const et0 = Number((weather?.et0Mm ?? (temp >= 32 ? 5.2 : 3.6)).toFixed(1));
    const latestScan = savedScans[0] ?? null;

    const sprayItem: SuggestionItem =
      rain >= 35 || wind > 15
        ? {
            id: "spray-hold",
            title: fmt(t.smartSuggestions.rainSprayAlertTitle, { rain }),
            desc: fmt(t.smartSuggestions.rainSprayAlertDesc, { crop: cropName }),
            ctaLabel: t.smartSuggestions.ctaCropStage,
            targetTab: "advisor",
            priority: true,
            tone: "rose",
            Icon: CloudRain,
          }
        : {
            id: "spray-open",
            title: t.smartSuggestions.calmSprayTitle,
            desc: fmt(t.smartSuggestions.calmSprayDesc, {
              wind,
              rain,
              crop: cropName,
            }),
            ctaLabel: t.smartSuggestions.ctaAdvisor,
            targetTab: "advisor",
            tone: "emerald",
            Icon: Wind,
          };

    const cropItem: SuggestionItem = {
      id: "crop-stage-tip",
      title: fmt(t.smartSuggestions.cropStageTipTitle, {
        crop: cropName,
        stage: stageName,
      }),
      desc: fmt(t.smartSuggestions.cropStageTipDesc, {
        action: stageAction,
        day: metrics.daysElapsed,
        total: metrics.totalDays,
      }),
      ctaLabel: t.smartSuggestions.ctaAdvisor,
      targetTab: "advisor",
      tone: "emerald",
      Icon: Sprout,
    };

    const irrigationItem: SuggestionItem = {
      id: "irrigation-et0",
      title: fmt(t.smartSuggestions.irrigationTipTitle, { et0 }),
      desc: fmt(t.smartSuggestions.irrigationTipDesc, {
        temp,
        humidity: hum,
      }),
      ctaLabel: t.smartSuggestions.ctaCropStage,
      targetTab: "advisor",
      tone: "sky",
      Icon: CloudRain,
    };

    const formattedBestPrice = topMandiRecord
      ? priceUnit === "kg"
        ? `${(topMandiRecord.modalPrice / 100).toFixed(2)}/${t.market.perKgShort}`
        : `${topMandiRecord.modalPrice.toLocaleString("en-IN")}/${t.market.perQuintalShort}`
      : "";

    const mandiItem: SuggestionItem = topMandiRecord
      ? {
          id: "mandi-top",
          title: fmt(t.smartSuggestions.mandiBestTitle, {
            commodity: topMandiRecord.commodity,
            price: formattedBestPrice,
          }),
          desc: fmt(t.smartSuggestions.mandiBestDesc, {
            market: topMandiRecord.market,
          }),
          ctaLabel: t.smartSuggestions.ctaMandi,
          targetTab: "market",
          priority: true,
          tone: "amber",
          Icon: TrendingUp,
        }
      : {
          id: "mandi-fallback",
          title: t.dashboard.viewMandiPrices,
          desc: t.dashboard.viewMandiDesc,
          ctaLabel: t.smartSuggestions.ctaMandi,
          targetTab: "market",
          tone: "amber",
          Icon: TrendingUp,
        };

    const spreadItem: SuggestionItem | null = topMandiRecord
      ? {
          id: "mandi-spread",
          title: fmt(t.smartSuggestions.mandiSpreadHoldTitle, {
            commodity: topMandiRecord.commodity,
          }),
          desc: fmt(t.smartSuggestions.mandiSpreadHoldDesc, {
            min:
              priceUnit === "kg"
                ? (topMandiRecord.minPrice / 100).toFixed(2)
                : topMandiRecord.minPrice.toLocaleString("en-IN"),
            max:
              priceUnit === "kg"
                ? (topMandiRecord.maxPrice / 100).toFixed(2)
                : topMandiRecord.maxPrice.toLocaleString("en-IN"),
          }),
          ctaLabel: t.smartSuggestions.ctaStorage,
          targetTab: "storage",
          tone: "amber",
          Icon: Warehouse,
        }
      : null;

    const storageItem: SuggestionItem = {
      id: "storage-finder",
      title: t.smartSuggestions.storageCheckTitle,
      desc: t.smartSuggestions.storageCheckDesc,
      ctaLabel: t.smartSuggestions.ctaStorage,
      targetTab: "storage",
      tone: "sky",
      Icon: Warehouse,
    };

    const scanItem: SuggestionItem = latestScan
      ? {
          id: "scan-followup",
          title: fmt(t.smartSuggestions.latestScanFollowupTitle, {
            disease: latestScan.diseaseName,
          }),
          desc: fmt(t.smartSuggestions.latestScanFollowupDesc, {
            crop: latestScan.cropName,
            severity: latestScan.isHealthy
              ? t.scanner.healthStatusHealthy
              : latestScan.severity,
          }),
          ctaLabel: t.smartSuggestions.ctaScanner,
          targetTab: "scanner",
          priority: !latestScan.isHealthy,
          tone: latestScan.isHealthy ? "emerald" : "rose",
          Icon: ScanLine,
        }
      : {
          id: "scan-preventive",
          title: t.smartSuggestions.noRecentScanTitle,
          desc: t.smartSuggestions.noRecentScanDesc,
          ctaLabel: t.smartSuggestions.ctaScanner,
          targetTab: "scanner",
          tone: "emerald",
          Icon: ScanLine,
        };

    return {
      all: [sprayItem, mandiItem, scanItem],
      cropSpray: [sprayItem, cropItem, irrigationItem],
      mandiProfit: spreadItem ? [mandiItem, spreadItem] : [mandiItem],
      storageHealth: [storageItem, scanItem],
    } satisfies Record<SuggestionTab, SuggestionItem[]>;
  }, [
    cropName,
    metrics.daysElapsed,
    metrics.totalDays,
    priceUnit,
    savedScans,
    stageAction,
    stageName,
    t,
    topMandiRecord,
    weather,
  ]);

  const activeItems = suggestions[tab];

  const toneBadge = (tone: SuggestionItem["tone"]) => {
    if (tone === "rose") {
      return "bg-rose-500/15 text-rose-700 dark:text-rose-300";
    }
    if (tone === "amber") {
      return "bg-amber-500/15 text-amber-800 dark:text-amber-300";
    }
    if (tone === "sky") {
      return "bg-sky-500/15 text-sky-700 dark:text-sky-300";
    }
    return "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300";
  };

  return (
    <section className="agri-glass-card relative overflow-hidden p-4 sm:p-5">
      <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-[#D97706] dark:text-amber-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="truncate">{t.smartSuggestions.title}</span>
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab("suggestions")}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-700/15 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] transition-colors hover:bg-emerald-500/20 dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <span>{t.nav.suggestions}</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            {t.smartSuggestions.subtitle}
          </p>
        </div>

        {/* Scrollable Pill Tabs */}
        <div
          role="tablist"
          aria-label={t.smartSuggestions.title}
          className="no-scrollbar flex w-full max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-emerald-950/10 bg-white/80 p-1 dark:border-white/[0.15] dark:bg-[#17231C] sm:w-auto"
        >
          {(
            [
              { id: "all", label: t.smartSuggestions.tabAll },
              { id: "cropSpray", label: t.smartSuggestions.tabCropSpray },
              { id: "mandiProfit", label: t.smartSuggestions.tabMandiProfit },
              { id: "storageHealth", label: t.smartSuggestions.tabStorageHealth },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold transition-colors duration-200 ${
                  active
                    ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                    : "text-slate-700 hover:text-[#064E3B] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {activeItems.map((item) => {
          const Icon = item.Icon;
          return (
            <div
              key={item.id}
              className="glass-panel flex min-w-0 flex-col justify-between gap-3 p-3.5"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${toneBadge(item.tone)}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.priority && (
                    <span className="shrink-0 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-extrabold text-rose-700 dark:text-rose-300">
                      {t.smartSuggestions.urgentBadge}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-sm font-extrabold leading-snug text-slate-900 dark:text-slate-50">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab(item.targetTab)}
                className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 active:scale-[0.98] dark:border-white/[0.14] dark:bg-[#101813] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
              >
                <span className="truncate">{item.ctaLabel.replace(" →", "")}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
});

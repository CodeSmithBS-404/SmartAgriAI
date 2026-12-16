"use client";

import React, {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  Bot,
  Check,
  Download,
  Leaf,
  Loader2,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import { scoreFuzzyText } from "@/lib/dsa/fuzzySearch";
import type { Translations } from "@/lib/translations";
import type { DiagnosisReport, Language } from "@/lib/types";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export type ScanFilter = "all" | "healthy" | "attention";
export type ScanSortMode = "newest" | "risk";

function getRiskRank(scan: DiagnosisReport): number {
  if (scan.isHealthy) return 0;
  const sev = (scan.severity || "").toLowerCase();
  if (sev === "critical" || sev === "high" || sev === "severe") return 3;
  if (sev === "moderate" || sev === "medium") return 2;
  return 1;
}

function formatScanThumbnailUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return getOptimizedCloudinaryUrl(url, 160, "fill", 160);
}

function formatRelativeDate(iso: string, lang: Language): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) {
    return lang === "hi" ? "अभी" : lang === "bn" ? "এইমাত্র" : "Just now";
  }
  if (diffMin < 60) {
    return lang === "hi"
      ? `${diffMin} मि`
      : lang === "bn"
        ? `${diffMin} মি`
        : `${diffMin}m`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return lang === "hi"
      ? `${diffHr} घं`
      : lang === "bn"
        ? `${diffHr} ঘ`
        : `${diffHr}h`;
  }
  const locale = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";
  return new Date(ts).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
  });
}

function getScanDisplayTitle(scan: DiagnosisReport): string {
  if (scan.title && scan.title.trim()) return scan.title.trim();
  const crop = scan.cropName?.trim() || "";
  const disease = scan.diseaseName?.trim() || "";
  if (crop && disease) return `${crop} — ${disease}`;
  return crop || disease || "Leaf Scan";
}

function groupScansByDate(
  scans: DiagnosisReport[],
  t: Translations
): Array<{ key: string; label: string; items: DiagnosisReport[] }> {
  const pinned: DiagnosisReport[] = [];
  const today: DiagnosisReport[] = [];
  const prev7: DiagnosisReport[] = [];
  const earlier: DiagnosisReport[] = [];

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;

  for (const scan of scans) {
    if (scan.pinned) {
      pinned.push(scan);
      continue;
    }
    const ts = Date.parse(scan.updatedAt || scan.timestamp);
    if (!Number.isFinite(ts) || ts >= startOfToday) {
      today.push(scan);
    } else if (ts >= sevenDaysAgo) {
      prev7.push(scan);
    } else {
      earlier.push(scan);
    }
  }

  const groups: Array<{ key: string; label: string; items: DiagnosisReport[] }> =
    [];
  if (pinned.length > 0) {
    groups.push({ key: "pinned", label: t.chat.pinnedGroup, items: pinned });
  }
  if (today.length > 0) {
    groups.push({ key: "today", label: t.chat.todayGroup, items: today });
  }
  if (prev7.length > 0) {
    groups.push({
      key: "prev7",
      label: t.chat.prev7DaysGroup,
      items: prev7,
    });
  }
  if (earlier.length > 0) {
    groups.push({
      key: "earlier",
      label: t.chat.earlierGroup,
      items: earlier,
    });
  }
  return groups;
}

function getSeverityDotClass(scan: DiagnosisReport): string {
  if (scan.isHealthy) return "bg-emerald-500";
  const sev = (scan.severity || "").toLowerCase();
  if (sev === "high" || sev === "severe") return "bg-rose-500";
  if (sev === "moderate" || sev === "medium") return "bg-amber-500";
  return "bg-emerald-500";
}

interface ScanHistoryRailProps {
  scans: DiagnosisReport[];
  activeScanId: string | null;
  loading: boolean;
  language: Language;
  t: Translations;
  sidebarOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onNewScan: () => void;
  onSelectScan: (scan: DiagnosisReport) => void;
  onTogglePin: (id: string) => void;
  onRenameScan: (id: string, title: string) => void;
  onAskCopilotScan: (scan: DiagnosisReport) => void;
  onDownloadReport: (scan: DiagnosisReport) => void;
  onShareScan: (scan: DiagnosisReport) => void;
  onDeleteScan: (id: string) => void;
  onClearAll: () => void;
}

export function ScanHistoryRail({
  scans,
  activeScanId,
  loading,
  language,
  t,
  sidebarOpen,
  mobileOpen,
  onCloseMobile,
  onToggleDesktop,
  onNewScan,
  onSelectScan,
  onTogglePin,
  onRenameScan,
  onAskCopilotScan,
  onDownloadReport,
  onShareScan,
  onDeleteScan,
  onClearAll,
}: ScanHistoryRailProps) {
  const isClient = useIsClient();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [filter, setFilter] = useState<ScanFilter>("all");
  const [sortMode, setSortMode] = useState<ScanSortMode>("newest");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [menuState, setMenuState] = useState<{
    scanId: string;
    top: number;
    left: number;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (renamingId) {
      window.setTimeout(() => renameInputRef.current?.focus(), 20);
    }
  }, [renamingId]);

  useEffect(() => {
    if (!menuState) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-scan-menu-trigger='true']")) return;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuState(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuState(null);
    };
    const handleScroll = () => setMenuState(null);

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [menuState]);

  const filteredScans = useMemo(() => {
    const q = deferredSearchQuery.trim();
    const list: Array<{ scan: DiagnosisReport; score: number }> = [];

    for (const scan of scans) {
      if (filter === "healthy" && !scan.isHealthy) continue;
      if (filter === "attention" && scan.isHealthy) continue;

      if (!q) {
        list.push({ scan, score: 50 });
        continue;
      }

      const terms = [
        scan.cropName,
        scan.diseaseName,
        scan.title,
        scan.affectedPart,
        scan.summary,
      ].filter((v): v is string => Boolean(v));

      let best = 0;
      for (const term of terms) {
        const s = scoreFuzzyText(q, term);
        if (s > best) best = s;
      }
      if (best > 0) {
        list.push({ scan, score: best });
      }
    }

    list.sort((a, b) => {
      if (sortMode === "risk") {
        const riskDiff = getRiskRank(b.scan) - getRiskRank(a.scan);
        if (riskDiff !== 0) return riskDiff;
      }
      if (q && b.score !== a.score) {
        return b.score - a.score;
      }
      return (
        new Date(b.scan.updatedAt || b.scan.timestamp).getTime() -
        new Date(a.scan.updatedAt || a.scan.timestamp).getTime()
      );
    });

    return list.map((entry) => entry.scan);
  }, [scans, filter, deferredSearchQuery, sortMode]);

  const groupedScans = useMemo(() => {
    if (sortMode === "risk") {
      return filteredScans.length > 0
        ? [{ key: "risk", label: t.scanner.sortRisk, items: filteredScans }]
        : [];
    }
    return groupScansByDate(filteredScans, t);
  }, [filteredScans, sortMode, t]);

  const activeMenuScan = useMemo(
    () => scans.find((s) => s.id === menuState?.scanId) ?? null,
    [scans, menuState]
  );

  const openMenuForButton = (scanId: string, btn: HTMLElement) => {
    const rect = btn.getBoundingClientRect();
    const menuWidth = 204;
    const menuHeight = 256;
    const left = Math.min(
      window.innerWidth - menuWidth - 12,
      Math.max(12, rect.right - menuWidth)
    );
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= menuHeight + 8
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuHeight - 6);

    setMenuState((prev) =>
      prev?.scanId === scanId ? null : { scanId, top, left }
    );
  };

  const commitRename = (scanId: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameScan(scanId, trimmed);
    }
    setRenamingId(null);
    setRenameDraft("");
  };

  const renderRailBody = (isMobileDrawer: boolean) => (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 space-y-2.5 border-b border-slate-200/80 p-3.5 dark:border-white/[0.1]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <Leaf className="h-4 w-4" />
            </span>
            <h2 className="truncate text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              {t.scanner.scanHistoryTitle}
            </h2>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
              {scans.length}
            </span>
          </div>

          <button
            type="button"
            onClick={isMobileDrawer ? onCloseMobile : onToggleDesktop}
            aria-label={
              isMobileDrawer ? t.scanner.cancelCameraBtn : t.scanner.hideScanSidebar
            }
            title={
              isMobileDrawer ? t.scanner.cancelCameraBtn : t.scanner.hideScanSidebar
            }
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#1A2430] dark:hover:text-slate-100"
          >
            {isMobileDrawer ? (
              <X className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* + New Scan Pill */}
        <button
          type="button"
          onClick={() => {
            onNewScan();
            if (isMobileDrawer) onCloseMobile();
          }}
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(16,185,129,0.45)] transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>{t.scanner.newScanBtn}</span>
        </button>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.scanner.searchScansPlaceholder}
            className="min-h-[36px] w-full rounded-xl border border-slate-200/80 bg-slate-50/90 py-1.5 pl-8 pr-8 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-100 dark:placeholder:text-slate-400 sm:text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={t.common.clear}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100/90 p-1 dark:bg-[#1A2430]">
          {(
            [
              { id: "all", label: t.scanner.filterAll },
              { id: "healthy", label: t.scanner.filterHealthy },
              { id: "attention", label: t.scanner.filterAttention },
            ] as const
          ).map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`truncate rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? "bg-white text-emerald-800 shadow-xs dark:bg-[#111820] dark:text-emerald-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Sort Order: Newest vs. Highest Risk */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100/80 p-1 dark:bg-[#1A2430]">
          {(
            [
              { id: "newest", label: t.scanner.sortNewest },
              { id: "risk", label: t.scanner.sortRisk },
            ] as const
          ).map((opt) => {
            const active = sortMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortMode(opt.id)}
                className={`truncate rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors ${
                  active
                    ? "bg-white text-[#064E3B] shadow-xs dark:bg-[#111820] dark:text-emerald-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Scan List */}
      <div
        className="agri-thin-scrollbar min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-2.5 py-2"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {loading && scans.length === 0 ? (
          <div className="space-y-2 p-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-2 dark:border-white/[0.08] dark:bg-[#1A2430]"
              >
                <div className="shimmer-skeleton h-11 w-11 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="shimmer-skeleton h-3 w-3/4 rounded" />
                  <div className="shimmer-skeleton h-2.5 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : groupedScans.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-3 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Leaf className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.scanner.noSavedScansShort}
            </p>
          </div>
        ) : (
          groupedScans.map((group) => (
            <div key={group.key} className="space-y-1">
              <p className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((scan) => {
                  const isActive = activeScanId === scan.id;
                  const isRenaming = renamingId === scan.id;
                  const thumbSrc = formatScanThumbnailUrl(
                    scan.thumbnailUrl || scan.imageDataUrl
                  );
                  const displayTitle = getScanDisplayTitle(scan);

                  return (
                    <div
                      key={scan.id}
                      className={`group relative flex items-center gap-2.5 rounded-2xl border p-2 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_88px] ${
                        isActive
                          ? "border-emerald-500/45 bg-emerald-500/12 dark:border-emerald-400/40 dark:bg-emerald-500/15"
                          : "border-transparent bg-transparent hover:border-slate-200/80 hover:bg-slate-50/90 dark:hover:border-white/[0.1] dark:hover:bg-[#182633]"
                      }`}
                    >
                      {isRenaming ? (
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <input
                            ref={renameInputRef}
                            type="text"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRename(scan.id);
                              if (e.key === "Escape") {
                                setRenamingId(null);
                                setRenameDraft("");
                              }
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-emerald-500/50 bg-white px-2 py-1 text-xs font-semibold text-slate-900 focus:outline-none dark:bg-[#111820] dark:text-slate-100"
                          />
                          <button
                            type="button"
                            onClick={() => commitRename(scan.id)}
                            aria-label={t.chat.saveRename}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(null);
                              setRenameDraft("");
                            }}
                            aria-label={t.chat.cancelRename}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectScan(scan);
                              if (isMobileDrawer) onCloseMobile();
                            }}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          >
                            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/[0.12] dark:bg-[#1A2430]">
                              {thumbSrc ? (
                                <img
                                  src={thumbSrc}
                                  alt={displayTitle}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-emerald-600 dark:text-emerald-400">
                                  <Leaf className="h-4 w-4" />
                                </div>
                              )}
                              {scan.pinned && (
                                <span
                                  aria-hidden="true"
                                  className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900/75 text-amber-300"
                                >
                                  <Pin className="h-2.5 w-2.5" />
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                                {displayTitle}
                              </p>
                              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                <span
                                  className={`h-2 w-2 shrink-0 rounded-full ${getSeverityDotClass(scan)}`}
                                />
                                <span>{Math.round(scan.confidence)}%</span>
                                <span aria-hidden="true">•</span>
                                <span className="truncate">
                                  {formatRelativeDate(
                                    scan.updatedAt || scan.timestamp,
                                    language
                                  )}
                                </span>
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            data-scan-menu-trigger="true"
                            aria-label={t.scanner.moreScanActions}
                            onClick={(e) => {
                              e.stopPropagation();
                              openMenuForButton(scan.id, e.currentTarget);
                            }}
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-opacity hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700/70 dark:hover:text-white ${
                              isActive || menuState?.scanId === scan.id
                                ? "opacity-100"
                                : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                            }`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-200/80 p-3 dark:border-white/[0.1]">
        {confirmClearAll ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/90 p-2 dark:border-rose-500/30 dark:bg-rose-950/50">
            <span className="truncate text-[11px] font-bold text-rose-800 dark:text-rose-200">
              {t.scanner.confirmClearAllScans}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmClearAll(false);
                  onClearAll();
                }}
                className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
              >
                {t.scanner.deleteScan}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-slate-700 dark:bg-[#1A2430] dark:text-slate-200"
              >
                {t.chat.cancelRename}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {loading && <Loader2 className="h-3 w-3 animate-spin text-emerald-500" />}
              {t.scanner.savedScansCount.replace(
                "{count}",
                String(scans.length)
              )}
            </span>
            {scans.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3 w-3" />
                {t.scanner.clearAllScansBtn}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Rail */}
      {sidebarOpen && (
        <aside className="hidden h-[calc(100vh-112px)] min-h-[540px] max-h-[820px] w-[272px] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-lg dark:border-white/[0.12] dark:bg-[#101C26]/92 lg:flex">
          {renderRailBody(false)}
        </aside>
      )}

      {/* Mobile Floating Rounded Drawer Portal (z-[70] strictly above TopBar & Bottom Dock) */}
      {isClient &&
        mobileOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t.scanner.scanHistoryTitle}
          >
            <div
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/50 transition-opacity duration-200"
            />
            <div className="fixed inset-y-3 left-3 flex w-[84vw] max-w-[310px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-white/[0.12] dark:bg-[#101C26]">
              {renderRailBody(true)}
            </div>
          </div>,
          document.body
        )}

      {/* Portal 3-Dot Action Menu */}
      {isClient &&
        menuState &&
        activeMenuScan &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: menuState.top, left: menuState.left }}
            className="fixed z-[90] min-w-[204px] rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xl dark:border-white/15 dark:bg-[#1A2430]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onTogglePin(activeMenuScan.id);
                setMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {activeMenuScan.pinned ? (
                <PinOff className="h-3.5 w-3.5 text-amber-500" />
              ) : (
                <Pin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
              <span>
                {activeMenuScan.pinned
                  ? t.scanner.unpinScan
                  : t.scanner.pinScan}
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setRenamingId(activeMenuScan.id);
                setRenameDraft(getScanDisplayTitle(activeMenuScan));
                setMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Pencil className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
              <span>{t.scanner.renameScan}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onAskCopilotScan(activeMenuScan);
                setMenuState(null);
                if (mobileOpen) onCloseMobile();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-emerald-300"
            >
              <Bot className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.scanner.askCopilotMenu}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDownloadReport(activeMenuScan);
                setMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>{t.scanner.downloadReportMenu}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onShareScan(activeMenuScan);
                setMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Share2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>{t.scanner.shareReport}</span>
            </button>

            <div className="my-1 h-px bg-slate-200/80 dark:bg-white/10" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDeleteScan(activeMenuScan.id);
                setMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.scanner.deleteScan}</span>
            </button>
          </div>,
          document.body
        )}
    </>
  );
}

"use client";

import React, { memo, useEffect, useMemo, useState } from "react";
import NextImage from "next/image";
import {
  Bug,
  Camera,
  Check,
  ChevronDown,
  ClipboardCheck,
  Plus,
  ScanLine,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import {
  computeCropPestThreats,
  generateDailyFieldTasks,
  type ThreatRiskLevel,
} from "@/lib/pest-radar";

interface CustomFieldTask {
  id: string;
  label: string;
}

interface StoredChecklistState {
  completedIds: string[];
  customTasks: CustomFieldTask[];
}

function getTodayStorageKey(cropId: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `smartagri_tasks_${y}-${m}-${d}_${cropId}`;
}

function readChecklistStorage(key: string): StoredChecklistState {
  if (typeof window === "undefined") {
    return { completedIds: [], customTasks: [] };
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { completedIds: [], customTasks: [] };
    const parsed = JSON.parse(raw) as Partial<StoredChecklistState>;
    return {
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((x): x is string => typeof x === "string")
        : [],
      customTasks: Array.isArray(parsed.customTasks)
        ? parsed.customTasks.filter(
            (x): x is CustomFieldTask =>
              Boolean(x) &&
              typeof x.id === "string" &&
              typeof x.label === "string",
          )
        : [],
    };
  } catch {
    return { completedIds: [], customTasks: [] };
  }
}

function writeChecklistStorage(key: string, state: StoredChecklistState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function getRiskBadgeClasses(risk: ThreatRiskLevel): string {
  if (risk === "high") {
    return "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300";
  }
  if (risk === "moderate") {
    return "bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300";
  }
  return "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/30 dark:text-emerald-300";
}

function getRiskBarClasses(risk: ThreatRiskLevel): string {
  if (risk === "high") return "bg-rose-500";
  if (risk === "moderate") return "bg-amber-500";
  return "bg-emerald-500";
}

export const PestRadarAndTasks = memo(function PestRadarAndTasks() {
  const { activeCrop, weather, savedScans, setActiveTab, t } = useApp();

  const [expandedThreatId, setExpandedThreatId] = useState<string | null>(null);
  const [newTaskInput, setNewTaskInput] = useState("");
  const [checklistState, setChecklistState] = useState<StoredChecklistState>({
    completedIds: [],
    customTasks: [],
  });

  const storageKey = useMemo(
    () => getTodayStorageKey(activeCrop.cropId),
    [activeCrop.cropId],
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setChecklistState(readChecklistStorage(storageKey));
    });
    return () => {
      active = false;
    };
  }, [storageKey]);

  const threats = useMemo(
    () =>
      computeCropPestThreats(activeCrop.cropId, activeCrop.stageKey, weather),
    [activeCrop.cropId, activeCrop.stageKey, weather],
  );

  const generatedTasks = useMemo(
    () =>
      generateDailyFieldTasks(activeCrop.cropId, activeCrop.stageKey, weather),
    [activeCrop.cropId, activeCrop.stageKey, weather],
  );

  const cropLabel = t.cropStage[`crop_${activeCrop.cropId}`];
  const stageLabel = t.cropStage[`stage_${activeCrop.stageKey}`];

  const latestScan = savedScans[0] ?? null;

  const allTaskItems = useMemo(() => {
    const autoItems = generatedTasks.map((task) => ({
      id: task.id,
      label: t.pestRadar.tasks[task.taskKey],
      isCustom: false,
    }));
    const customItems = checklistState.customTasks.map((ct) => ({
      id: ct.id,
      label: ct.label,
      isCustom: true,
    }));
    return [...autoItems, ...customItems];
  }, [generatedTasks, checklistState.customTasks, t.pestRadar.tasks]);

  const completedSet = useMemo(
    () => new Set(checklistState.completedIds),
    [checklistState.completedIds],
  );

  const completedCount = allTaskItems.filter((item) =>
    completedSet.has(item.id),
  ).length;
  const totalCount = allTaskItems.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleTask = (taskId: string) => {
    setChecklistState((prev) => {
      const exists = prev.completedIds.includes(taskId);
      const next: StoredChecklistState = {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((id) => id !== taskId)
          : [...prev.completedIds, taskId],
      };
      writeChecklistStorage(storageKey, next);
      return next;
    });
  };

  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskInput.trim();
    if (!trimmed) return;
    const newId = `custom-${Date.now()}`;
    setChecklistState((prev) => {
      const next: StoredChecklistState = {
        ...prev,
        customTasks: [...prev.customTasks, { id: newId, label: trimmed }],
      };
      writeChecklistStorage(storageKey, next);
      return next;
    });
    setNewTaskInput("");
  };

  const handleDeleteCustomTask = (taskId: string) => {
    setChecklistState((prev) => {
      const next: StoredChecklistState = {
        completedIds: prev.completedIds.filter((id) => id !== taskId),
        customTasks: prev.customTasks.filter((ct) => ct.id !== taskId),
      };
      writeChecklistStorage(storageKey, next);
      return next;
    });
  };

  return (
    <section className="agri-glass-card relative overflow-hidden p-5 sm:p-6">
      {/* Subtle Botanical Pest/Leaf Watermark */}
      <svg
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-4 -right-4 h-36 w-36 text-[#059669] opacity-[0.16] dark:text-emerald-300 dark:opacity-[0.14]"
      >
        <circle
          cx="70"
          cy="70"
          r="54"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle cx="70" cy="70" r="34" stroke="currentColor" strokeWidth="1.1" />
        <path
          d="M70 16 L70 124 M16 70 L124 70"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.7"
        />
        <path
          d="M95 45 C 62 52, 46 72, 48 98 C 72 95, 92 76, 95 45 Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M48 98 C 65 80, 78 64, 95 45"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Panel: Live Pest & Disease Risk Radar */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-lg">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <Bug className="h-4 w-4" />
                  </span>
                  {t.pestRadar.radarTitle}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.pestRadar.radarSubtitle
                    .replace("{crop}", cropLabel)
                    .replace("{stage}", stageLabel)}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {threats.map((threat) => {
                const isExpanded = expandedThreatId === threat.id;
                const riskText =
                  threat.risk === "high"
                    ? t.pestRadar.riskHigh
                    : threat.risk === "moderate"
                      ? t.pestRadar.riskModerate
                      : t.pestRadar.riskLow;

                return (
                  <div
                    key={threat.id}
                    className="glass-panel p-3.5 transition-colors hover:border-emerald-500/30"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedThreatId((prev) =>
                          prev === threat.id ? null : threat.id,
                        )
                      }
                      aria-expanded={isExpanded}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <ShieldAlert
                            className={`h-4 w-4 shrink-0 ${
                              threat.risk === "high"
                                ? "text-rose-500"
                                : threat.risk === "moderate"
                                  ? "text-amber-500"
                                  : "text-emerald-500"
                            }`}
                          />
                          <span className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-100">
                            {t.pestRadar.threats[threat.id]}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ring-1 ${getRiskBadgeClasses(threat.risk)}`}
                          >
                            {riskText} • {threat.score}%
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </div>

                      {/* Risk Meter */}
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                        <div
                          className={`h-full w-full origin-left rounded-full transition-transform duration-500 ease-[var(--ease-buttery)] ${getRiskBarClasses(threat.risk)}`}
                          style={{
                            transform: `scaleX(${Math.max(0, Math.min(100, threat.score)) / 100})`,
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t.pestRadar.triggers[threat.triggerKey]}
                      </p>
                    </button>

                    {isExpanded && (
                      <div className="mt-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/8 px-3 py-2 text-xs text-slate-700 dark:bg-emerald-500/10 dark:text-slate-200">
                        <span className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                          {t.pestRadar.preventionTipLabel}:{" "}
                        </span>
                        {t.pestRadar.tips[threat.id]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer: Latest Leaf Scan + Scan Leaf Now CTA */}
          <div className="glass-panel mt-4 flex flex-wrap items-center justify-between gap-3 p-3">
            {latestScan ? (
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-emerald-950/10 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
                  <NextImage
                    src={getOptimizedCloudinaryUrl(
                      latestScan.imageDataUrl,
                      160,
                    )}
                    alt={latestScan.diseaseName}
                    fill
                    sizes="44px"
                    unoptimized={latestScan.imageDataUrl.startsWith("data:")}
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.pestRadar.latestScanLabel}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-100">
                      {latestScan.diseaseName}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        latestScan.isHealthy
                          ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                          : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      {latestScan.isHealthy
                        ? t.pestRadar.healthyBadge
                        : `${latestScan.severity} • ${latestScan.confidence}%`}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <ScanLine className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.pestRadar.noScanYet}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab("scanner")}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-600/90 px-4 py-2 text-xs font-extrabold text-white shadow-sm backdrop-blur-md transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-emerald-600 active:scale-[0.97] dark:bg-emerald-500/90 dark:hover:bg-emerald-500"
            >
              <Camera className="h-3.5 w-3.5" />
              {t.pestRadar.scanLeafNow}
            </button>
          </div>
        </div>

        {/* Right Panel: Smart Daily Field Checklist (Level 2) */}
        <div className="glass-panel flex flex-col justify-between p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-slate-50 sm:text-base">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300">
                  <ClipboardCheck className="h-4 w-4" />
                </span>
                {t.pestRadar.checklistTitle}
              </h3>
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                {t.pestRadar.completedLabel
                  .replace("{done}", String(completedCount))
                  .replace("{total}", String(totalCount))}
              </span>
            </div>

            {/* Slim Progress Bar */}
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
              <div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-transform duration-500 ease-[var(--ease-buttery)]"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(100, completionPct)) / 100})`,
                }}
              />
            </div>

            {/* Interactive Checklist Items */}
            <ul className="mt-3.5 space-y-2">
              {allTaskItems.map((item) => {
                const checked = completedSet.has(item.id);
                return (
                  <li
                    key={item.id}
                    className={`group flex items-start justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                      checked
                        ? "border-emerald-500/25 bg-emerald-500/10 dark:bg-emerald-500/15"
                        : "border-emerald-950/10 bg-white/90 hover:border-emerald-500/30 dark:border-white/[0.14] dark:bg-[#111820]"
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleTask(item.id)}
                      className="flex min-w-0 flex-1 items-start gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                    >
                      <span
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-md border-[1.5px] transition-colors duration-150 ${
                          checked
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 bg-white group-hover:border-emerald-500 dark:border-white/25 dark:bg-[#14222E]"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span
                        className={`text-xs font-semibold leading-snug transition-[color,opacity] duration-200 ${
                          checked
                            ? "text-slate-400 line-through dark:text-slate-500"
                            : "text-slate-800 dark:text-slate-100"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                    {item.isCustom && (
                      <button
                        type="button"
                        aria-label="Remove task"
                        onClick={() => handleDeleteCustomTask(item.id)}
                        className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Add Custom Quick Task Form */}
          <form onSubmit={handleAddCustomTask} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newTaskInput}
              onChange={(e) => setNewTaskInput(e.target.value)}
              placeholder={t.pestRadar.addTaskPlaceholder}
              className="min-h-[42px] min-w-0 flex-1 rounded-full border border-emerald-950/15 bg-white px-4 text-base text-slate-900 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none dark:border-white/[0.15] dark:bg-[#111820] dark:text-slate-100 dark:placeholder:text-slate-400 sm:text-xs"
            />
            <button
              type="submit"
              disabled={!newTaskInput.trim()}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1 rounded-full bg-[#064E3B] px-3.5 text-xs font-extrabold text-white transition hover:bg-[#043b2d] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.pestRadar.addTaskButton}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
});

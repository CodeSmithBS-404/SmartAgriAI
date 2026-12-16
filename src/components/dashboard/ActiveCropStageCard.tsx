"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronRight,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  X,
} from "lucide-react";
import { LeafSproutFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import {
  ACTIVE_CROP_IDS,
  computeCropStageMetrics,
  CROP_STAGE_ORDER,
  getStageWeatherStatus,
} from "@/lib/crop-stages";
import type { ActiveCropId, CropStageKey } from "@/lib/types";

export const ActiveCropStageCard = React.memo(function ActiveCropStageCard() {
  const {
    t,
    activeCrop,
    updateActiveCrop,
    advanceCropStage,
    farmProfile,
    profileLoading,
    weather,
  } = useApp();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheetOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sheetOpen]);
  const [draftCropId, setDraftCropId] = useState<ActiveCropId>(activeCrop.cropId);
  const [draftStageKey, setDraftStageKey] = useState<CropStageKey>(
    activeCrop.stageKey
  );
  const [draftSowingDate, setDraftSowingDate] = useState<string>(
    activeCrop.sowingDate
  );

  const metrics = useMemo(
    () =>
      computeCropStageMetrics(
        activeCrop.cropId,
        activeCrop.stageKey,
        activeCrop.sowingDate
      ),
    [activeCrop.cropId, activeCrop.sowingDate, activeCrop.stageKey]
  );

  const weatherFit = useMemo(
    () =>
      getStageWeatherStatus(
        activeCrop.cropId,
        metrics.effectiveStage,
        weather
      ),
    [activeCrop.cropId, metrics.effectiveStage, weather]
  );

  const cropLabel = t(`cropStage.crop_${activeCrop.cropId}`);
  const stageLabel = t(`cropStage.stage_${metrics.effectiveStage}`);
  const nextActionText = t(`cropStage.action_${metrics.effectiveStage}`);

  const weatherBadgeClass =
    weatherFit === "good"
      ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25"
      : weatherFit === "caution"
        ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25"
        : "bg-red-50 text-[#DC2626] ring-1 ring-red-200 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-400/25";

  const weatherBadgeText =
    weatherFit === "good"
      ? t.cropStage.weatherIdeal
      : weatherFit === "caution"
        ? t.cropStage.weatherWatch
        : t.cropStage.weatherProtect;

  const openSwitcher = () => {
    setDraftCropId(activeCrop.cropId);
    setDraftStageKey(metrics.effectiveStage);
    setDraftSowingDate(activeCrop.sowingDate);
    setSheetOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateActiveCrop({
      cropId: draftCropId,
      stageKey: draftStageKey,
      sowingDate: draftSowingDate,
    });
    setSheetOpen(false);
  };

  return (
    <>
      <div className="agri-glass-interactive relative flex h-full w-full min-w-0 flex-col justify-between gap-2 overflow-hidden bg-gradient-to-br from-emerald-500/[0.08] via-teal-500/[0.04] to-transparent p-3.5 sm:p-5 dark:from-emerald-500/[0.08] dark:via-teal-500/[0.03] dark:to-transparent">
        <LeafSproutFlourish className="absolute -bottom-2 -right-2 h-16 w-16 text-emerald-700 opacity-[0.14] dark:text-emerald-300 dark:opacity-[0.12] sm:-bottom-3 sm:-right-3 sm:h-24 sm:w-24 sm:opacity-[0.18] dark:sm:opacity-[0.14]" />

        <div className="relative z-10 flex items-start justify-between gap-1.5">
          <span className="min-w-0 text-[10px] font-semibold uppercase leading-tight tracking-wide text-slate-600 dark:text-slate-300 sm:text-xs sm:font-bold">
            {t.cropStage.cardTitle}
          </span>
          <div className="shrink-0 rounded-xl bg-emerald-500/15 p-1.5 text-[#10B981] sm:p-2">
            <Sprout className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>

        <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center py-2 sm:py-3">
          {profileLoading ? (
            <div className="space-y-2">
              <div className="shimmer-skeleton h-6 w-32 rounded-lg" />
              <div className="shimmer-skeleton h-2.5 w-full rounded-full" />
              <div className="shimmer-skeleton h-9 w-full rounded-xl" />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="truncate text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                  {cropLabel}
                </p>
                <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300 sm:px-2.5 sm:text-[11px]">
                  {stageLabel}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>
                  {t("cropStage.dayProgress", {
                    day: metrics.daysElapsed,
                    total: metrics.totalDays,
                  })}
                </span>
                <span className="font-bold text-[#064E3B] dark:text-emerald-300">
                  {metrics.progressPercent}%
                </span>
              </div>

              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                <motion.div
                  key={`${activeCrop.cropId}-${metrics.progressPercent}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${metrics.progressPercent}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#064E3B] via-[#10B981] to-teal-400"
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px]">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {metrics.daysToHarvest === 0
                    ? t.cropStage.harvestReadyNow
                    : t("cropStage.harvestIn", {
                        days: metrics.daysToHarvest,
                      })}{" "}
                  • {farmProfile.acreage} {t.common.acreShort}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 font-bold ${weatherBadgeClass}`}
                >
                  {weatherBadgeText}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 rounded-xl border border-emerald-950/10 bg-white/80 px-2.5 py-1.5 text-[11px] leading-snug text-slate-700 dark:border-white/[0.15] dark:bg-[#17231C] dark:text-slate-200">
                <strong className="font-bold text-[#064E3B] dark:text-emerald-300">
                  {t.cropStage.nextActionLabel}:
                </strong>{" "}
                {nextActionText}
              </p>
            </>
          )}
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-1.5 border-t border-emerald-950/10 pt-2 dark:border-white/10 sm:gap-2 sm:pt-2.5">
          <button
            type="button"
            onClick={openSwitcher}
            className="inline-flex min-h-[32px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-emerald-950/15 bg-white/75 px-2.5 py-1 text-[10px] font-bold text-[#064E3B] transition hover:bg-emerald-50 active:scale-[0.97] dark:border-white/15 dark:bg-slate-900/65 dark:text-emerald-300 dark:hover:bg-slate-800 sm:min-h-[34px] sm:px-3 sm:text-[11px]"
          >
            <SlidersHorizontal className="h-3 w-3 shrink-0 text-[#10B981]" />
            <span className="min-w-0 truncate">{t.cropStage.changeBtn}</span>
          </button>

          <button
            type="button"
            onClick={advanceCropStage}
            title={t.cropStage.advanceBtn}
            className="inline-flex min-h-[32px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[#064E3B] px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-[#043b2d] active:scale-[0.97] dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:min-h-[34px] sm:px-3 sm:text-[11px]"
          >
            <span className="min-w-0 truncate">{t.cropStage.advanceBtn}</span>
            <ChevronRight className="h-3 w-3 shrink-0" />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet / Desktop Modal rendered via React Portal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {sheetOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t.cropStage.changeBtn}
                className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                onClick={() => setSheetOpen(false)}
              >
                <motion.form
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.96 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={handleSave}
                  className="w-full max-w-lg rounded-t-3xl border border-emerald-950/15 bg-white/98 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85),0_24px_60px_rgba(15,23,42,0.28)] dark:border-white/[0.15] dark:bg-[#101813]/98 dark:shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:rounded-2xl"
                >
              {/* Mobile drag handle */}
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700 md:hidden" />

              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50">
                  <Sparkles className="h-4 w-4 text-[#10B981]" />
                  {t.cropStage.changeBtn}
                </h3>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label={t.cropStage.cancelBtn}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-emerald-950/10 bg-white/60 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-800 dark:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.cropStage.cropLabel}
                  </p>
                  <div className="mt-2 flex snap-x gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible">
                    {ACTIVE_CROP_IDS.map((cid) => {
                      const active = draftCropId === cid;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => setDraftCropId(cid)}
                          className={`min-h-[38px] shrink-0 snap-start rounded-full px-3.5 py-1.5 text-xs font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
                            active
                              ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500"
                              : "border border-emerald-950/10 bg-white/75 text-slate-700 hover:bg-emerald-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          {t(`cropStage.crop_${cid}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.cropStage.stageLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {CROP_STAGE_ORDER.map((sKey) => {
                      const active = draftStageKey === sKey;
                      return (
                        <button
                          key={sKey}
                          type="button"
                          onClick={() => {
                            setDraftStageKey(sKey);
                            setDraftSowingDate("");
                          }}
                          className={`min-h-[40px] rounded-xl px-2.5 py-1.5 text-xs font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
                            active
                              ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500"
                              : "border border-emerald-950/10 bg-white/75 text-slate-700 hover:bg-emerald-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          {t(`cropStage.stage_${sKey}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="active-crop-sowing-date"
                      className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#10B981]" />
                      {t.cropStage.sowingDateLabel}
                    </label>
                    {draftSowingDate && (
                      <button
                        type="button"
                        onClick={() => setDraftSowingDate("")}
                        className="text-[11px] font-bold text-[#064E3B] underline dark:text-emerald-300"
                      >
                        {t.cropStage.clearDateBtn}
                      </button>
                    )}
                  </div>
                  <input
                    id="active-crop-sowing-date"
                    type="date"
                    value={draftSowingDate}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setDraftSowingDate(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:focus:border-[#10B981] sm:text-sm"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-emerald-950/15 bg-white/70 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98] dark:border-white/15 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
                >
                  {t.cropStage.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500/90 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(16,185,129,0.28)] transition hover:bg-emerald-500 active:scale-[0.98] sm:text-sm"
                >
                  <Check className="h-4 w-4" />
                  {t.cropStage.saveBtn}
                </button>
                  </div>
                </motion.form>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
});

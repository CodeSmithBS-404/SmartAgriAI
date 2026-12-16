"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  BookOpenText,
  Calculator,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  CloudRain,
  Copy,
  Download,
  Eye,
  FileImage,
  FlaskConical,
  GitCompare,
  Leaf,
  ListChecks,
  Loader2,
  MessageSquarePlus,
  Printer,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Wind,
  X,
  ZoomIn,
} from "lucide-react";
import { TranslateResultBanner } from "@/components/common/TranslateResultBanner";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import {
  computeLeafRiskScore,
  estimateSprayTreatmentCostInr,
  loadChecklistCompletion,
  saveChecklistCompletion,
} from "@/lib/dsa/leafAnalytics";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import {
  CONDITION_LABELS,
  getTargetLanguageLabel,
  SEVERITY_LABELS,
} from "@/lib/language";
import type { DiagnosisReport } from "@/lib/types";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function DiagnosisReportCard({
  report,
  onTryAnotherPhoto,
  onRetryAnalysis,
  onResetScanner,
  onTranslated,
}: {
  report: DiagnosisReport;
  onTryAnotherPhoto?: () => void;
  onRetryAnalysis?: () => void;
  onResetScanner?: () => void;
  onTranslated?: (translated: DiagnosisReport) => void;
}) {
  const isClient = useIsClient();
  const {
    t,
    language,
    weather,
    saveScan,
    savedScans,
    askFollowUpInChat,
    addKhataEntry,
    setActiveTab,
    showToast,
    showError,
  } = useApp();
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [treatmentTab, setTreatmentTab] = useState<
    "organic" | "chemical" | "prevention"
  >("organic");
  const [showCompare, setShowCompare] = useState(false);
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>(
    () => loadChecklistCompletion(report.id)
  );

  const toggleChecklistStep = (stepKey: string) => {
    setChecklistState((prev) => {
      const next = { ...prev, [stepKey]: !prev[stepKey] };
      saveChecklistCompletion(report.id, next);
      return next;
    });
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [lightboxOpen]);

  const previousMatchingScan = useMemo(() => {
    const currentCrop = (report.cropName || "").toLowerCase().trim();
    if (!currentCrop || savedScans.length === 0) return null;
    const primaryToken = currentCrop.split(/[\s(]/)[0];
    return (
      savedScans.find((item) => {
        if (item.id === report.id || !item.isPlant) return false;
        const itemCrop = (item.cropName || "").toLowerCase();
        return (
          itemCrop === currentCrop ||
          (primaryToken.length >= 3 && itemCrop.includes(primaryToken))
        );
      }) ?? null
    );
  }, [report.cropName, report.id, savedScans]);

  const severityRank = (r: DiagnosisReport) =>
    r.isHealthy ? 0 : r.severity === "Low" ? 1 : r.severity === "Moderate" ? 2 : 3;

  const comparisonDelta = previousMatchingScan
    ? severityRank(report) < severityRank(previousMatchingScan)
      ? "improved"
      : severityRank(report) > severityRank(previousMatchingScan)
        ? "worsened"
        : "unchanged"
    : null;

  const reportLanguage = report.language ?? "en";
  const needsTranslation = Boolean(onTranslated && reportLanguage !== language);

  const handleTranslate = async () => {
    if (!onTranslated || translating) return;
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "leaf-report",
          payload: report,
          language: getTargetLanguageLabel(language),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as DiagnosisReport & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Translation failed.");
      }
      onTranslated(data);
      showToast(
        `Translated to ${LANGUAGE_LABELS[language].native}`,
        "success"
      );
    } catch (err) {
      showError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  };

  const sprayBanner = useMemo(() => {
    if (!weather) {
      return {
        tone: "neutral" as const,
        text: t.scanner.sprayWeatherLoading,
      };
    }
    const wind = Math.round(weather.windKmh ?? 0);
    const rain = Math.round(weather.rainRiskPercent ?? 0);
    if (rain >= 50 || wind > 18) {
      return {
        tone: "delay" as const,
        text: t("scanner.sprayReadyDelay", { wind, rain }),
      };
    }
    if (rain >= 25 || wind > 12) {
      return {
        tone: "caution" as const,
        text: t("scanner.sprayReadyCaution", { wind, rain }),
      };
    }
    return {
      tone: "good" as const,
      text: t("scanner.sprayReadyGood", { wind, rain }),
    };
  }, [t, weather]);

  const spreadRisk = useMemo(
    () =>
      computeLeafRiskScore(
        report,
        report.affectedPart,
        weather
          ? {
              humidity: weather.humidity,
              rainRiskPercent: weather.rainRiskPercent,
              tempC: weather.currentTemp,
            }
          : null
      ),
    [report, weather]
  );

  const rescanDateLabel = useMemo(() => {
    const baseMs = Date.parse(report.timestamp);
    if (!Number.isFinite(baseMs)) return "";
    const target = new Date(baseMs + 5 * 24 * 60 * 60 * 1000);
    const locale = language === "hi" ? "hi-IN" : language === "bn" ? "bn-IN" : "en-IN";
    return target.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
    });
  }, [language, report.timestamp]);

  const translateBanner = needsTranslation ? (
    <TranslateResultBanner
      sourceLanguage={reportLanguage}
      targetLanguage={language}
      translating={translating}
      onTranslate={() => void handleTranslate()}
      subject="report"
    />
  ) : null;

  // Non-plant object detected (Stage 1 validation)
  if (report.isPlant === false) {
    const objectLabel = report.detectedObject || "a non-plant object";
    return (
      <div className="rounded-2xl bg-amber-50 p-6 shadow-sm ring-1 ring-amber-200 dark:bg-amber-950/50 dark:ring-amber-800">
        {translateBanner}
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D97706] text-white shadow-xs">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
              {t.scanner.notPlantBadge}
            </span>
            <h3 className="mt-2 text-lg font-extrabold text-amber-950 dark:text-amber-100">
              {t("scanner.nonPlantTitle", { object: objectLabel })}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
              {report.nonPlantMessage ||
                `This looks like ${objectLabel}, not a plant leaf. Please upload a clear photo of a crop leaf for diagnosis.`}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {onRetryAnalysis && (
                <button
                  type="button"
                  onClick={onRetryAnalysis}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#064E3B] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-[transform,background-color] duration-200 hover:bg-[#043b2d] active:scale-[0.97] dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.common.retry}</span>
                </button>
              )}
              {onTryAnotherPhoto && (
                <button
                  type="button"
                  onClick={onTryAnotherPhoto}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-500/85 px-5 py-2.5 text-xs font-bold text-white shadow-[0_8px_24px_rgba(16,185,129,0.28)] ring-1 ring-inset ring-white/25 backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-emerald-500 active:scale-[0.97] sm:text-sm"
                >
                  <Camera className="h-4 w-4" />
                  <span>{t.scanner.tryAnotherPhoto}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isSaved = savedScans.some((item) => item.id === report.id);

  const handleSave = async () => {
    setSaving(true);
    await saveScan(report);
    setSaving(false);
  };

  const conditionLabel =
    CONDITION_LABELS[language][report.conditionType] ?? report.conditionType;
  const severityLabel =
    SEVERITY_LABELS[language][report.severity] ?? report.severity;

  const partLabel =
    report.affectedPart === "stem"
      ? t.scanner.partStem
      : report.affectedPart === "fruit"
        ? t.scanner.partFruit
        : t.scanner.partLeaf;

  const clarityLabel =
    report.clarityStatus === "lowLight"
      ? t.scanner.clarityLowLight
      : report.clarityStatus === "blurry"
        ? t.scanner.clarityBlurry
        : report.clarityStatus === "good"
          ? t.scanner.clarityGood
          : null;

  const displayImageSrc = report.imageDataUrl
    ? getOptimizedCloudinaryUrl(report.imageDataUrl, 960)
    : report.thumbnailUrl
      ? getOptimizedCloudinaryUrl(report.thumbnailUrl, 960)
      : "";

  const fullImageSrc = report.imageDataUrl || report.thumbnailUrl || "";

  const formattedShareText = [
    t.scanner.shareHeader,
    `${t.scanner.shareCrop}: ${report.cropName}`,
    `${t.scanner.shareCondition}: ${conditionLabel}`,
    `${t.scanner.shareDiagnosis}: ${report.diseaseName}`,
    `${t.scanner.shareSeverity}: ${severityLabel} (${report.confidence}% ${t.scanner.shareConfidence})`,
    ``,
    `${t.scanner.shareSummary}: ${report.summary}`,
    ``,
    `${t.scanner.shareSymptoms}:`,
    ...report.symptoms.map((s) => `• ${s}`),
    ``,
    `${t.scanner.shareOrganic}:`,
    ...report.organicTreatment.map((s, i) => `${i + 1}. ${s}`),
    ``,
    `${t.scanner.shareChemical}:`,
    ...report.chemicalTreatment.steps.map((s, i) => `${i + 1}. ${s}`),
    `${t.scanner.shareCaution}: ${report.chemicalTreatment.caution}`,
    ``,
    `${t.scanner.sharePrevention}:`,
    ...report.preventionSteps.map((s) => `• ${s}`),
  ].join("\n");

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(formattedShareText)}`;

  const handleCopyPlan = async () => {
    try {
      await navigator.clipboard.writeText(formattedShareText);
      setCopied(true);
      showToast(t.scanner.copiedToast, "success");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast(t.scanner.copyFailedToast, "error");
    }
  };

  const severityStyles = report.isHealthy
    ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800"
    : report.severity === "Critical"
      ? "bg-red-50 text-[#DC2626] ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800"
      : report.severity === "Moderate"
        ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
        : "bg-emerald-50 text-[#10B981] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800";

  const conditionStyles =
    report.conditionType === "Healthy"
      ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200"
      : report.conditionType === "Pest Infestation"
        ? "bg-red-50 text-red-900 ring-1 ring-red-200"
        : report.conditionType === "Nutrient Deficiency"
          ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
          : "bg-slate-100 text-slate-800 ring-1 ring-slate-200";

  return (
    <div className="agri-glass-card animate-fade-slide-up p-5 sm:p-6">
      {translateBanner}
      {/* Prominent Visual Diagnosis Header (Split Layout: Framed Leaf Photo + Diagnosis Summary) */}
      <div className="flex flex-col gap-4 border-b border-slate-200/70 pb-5 dark:border-white/[0.08] sm:flex-row sm:items-start">
        {/* Framed Scanned Leaf Preview */}
        <div className="shrink-0 sm:w-[220px]">
          <button
            type="button"
            disabled={!displayImageSrc}
            onClick={() => {
              if (displayImageSrc) setLightboxOpen(true);
            }}
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 text-left shadow-sm transition-transform duration-200 hover:scale-[1.01] disabled:cursor-default dark:border-white/15 dark:bg-[#1A2430] sm:aspect-[4/3]"
          >
            {displayImageSrc ? (
              <img
                src={displayImageSrc}
                alt={`${report.cropName} — ${report.diseaseName}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                <FileImage className="h-8 w-8" />
              </div>
            )}

            <span className="absolute left-2 top-2 inline-flex max-w-[85%] items-center gap-1 truncate rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
              <Sprout className="h-3 w-3 shrink-0 text-emerald-300" />
              <span className="truncate">
                {report.cropName} • {partLabel}
              </span>
            </span>

            {displayImageSrc && (
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white opacity-95 backdrop-blur-sm transition-opacity sm:opacity-80 sm:group-hover:opacity-100">
                <ZoomIn className="h-3 w-3 text-emerald-300" />
                <span>{t.scanner.zoomInspectLabel}</span>
              </span>
            )}
          </button>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 shrink-0" />
              {new Date(report.timestamp).toLocaleDateString([], {
                month: "short",
                day: "numeric",
              })}{" "}
              •{" "}
              {new Date(report.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            {clarityLabel && (
              <span
                className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                  report.clarityStatus === "good"
                    ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                }`}
              >
                {clarityLabel}
              </span>
            )}
          </div>
        </div>

        {/* Diagnosis Headline, Health Pill, Condition & Confidence/Severity */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${severityStyles}`}
              >
                {report.isHealthy ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertOctagon className="h-3.5 w-3.5" />
                )}
                {report.isHealthy
                  ? t.scanner.healthStatusHealthy
                  : `${t.scanner.needsAttentionBadge} • ${severityLabel}`}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${conditionStyles}`}
              >
                {conditionLabel}
              </span>
            </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300">
                  {report.confidence}% {t.scanner.shareConfidence}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ring-1 ${
                    spreadRisk.level === "urgent"
                      ? "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300"
                      : spreadRisk.level === "elevated"
                        ? "bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300"
                        : "bg-emerald-500/12 text-[#064E3B] ring-emerald-500/25 dark:text-emerald-300"
                  }`}
                >
                  <Activity className="h-3 w-3 shrink-0" />
                  {t.scanner.spreadRiskLabel}: {spreadRisk.score}/100 (
                  {spreadRisk.level === "urgent"
                    ? t.scanner.riskUrgent
                    : spreadRisk.level === "elevated"
                      ? t.scanner.riskElevated
                      : t.scanner.riskLow}
                  )
                </span>
              </div>
          </div>

          <h3 className="mt-2.5 text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {report.diseaseName}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {report.summary}
          </p>

          {/* Confidence % & Visual Affected Severity Gauge */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">
                  {t.scanner.confidence}
                </span>
                <span className="text-[#064E3B] dark:text-emerald-300">
                  {report.confidence}%
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
                <motion.div
                  key={`${report.id}-${report.confidence}`}
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: Math.max(0.02, Math.min(1, report.confidence / 100)),
                  }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full w-full origin-left rounded-full ${
                    report.isHealthy
                      ? "bg-gradient-to-r from-[#10B981] to-teal-400"
                      : "bg-gradient-to-r from-[#064E3B] to-[#10B981]"
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">
                  {t.scanner.severityMeterLabel}
                </span>
                <span
                  className={
                    report.isHealthy
                      ? "text-emerald-600 dark:text-emerald-400"
                      : report.severity === "Critical"
                        ? "text-rose-600 dark:text-rose-400"
                        : report.severity === "Moderate"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                  }
                >
                  {report.isHealthy ? t.scanner.healthStatusHealthy : severityLabel}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((step) => {
                  const currentLevel = report.isHealthy
                    ? 0
                    : report.severity === "Low"
                      ? 1
                      : report.severity === "Moderate"
                        ? 2
                        : 3;
                  const active = step <= currentLevel;
                  const barColor =
                    currentLevel === 3
                      ? "bg-rose-500"
                      : currentLevel === 2
                        ? "bg-amber-500"
                        : "bg-emerald-500";
                  return (
                    <div
                      key={step}
                      className={`h-2.5 rounded-full transition-colors duration-300 ${
                        report.isHealthy && step === 1
                          ? "bg-emerald-500/50"
                          : active
                            ? barColor
                            : "bg-slate-200/75 dark:bg-slate-800"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Weather Spray Check + 5-Day Re-Scan Reminder */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="status"
          className={`flex flex-1 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-bold sm:text-sm ${
            sprayBanner.tone === "good"
              ? "border-emerald-500/30 bg-emerald-500/10 text-[#064E3B] dark:bg-emerald-500/15 dark:text-emerald-200"
              : sprayBanner.tone === "caution"
                ? "border-amber-500/35 bg-amber-500/10 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
                : sprayBanner.tone === "delay"
                  ? "border-rose-500/35 bg-rose-500/10 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200"
                  : "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/12 dark:bg-[#1A2430] dark:text-slate-300"
          }`}
        >
          {sprayBanner.tone === "good" ? (
            <Wind className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <CloudRain className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          )}
          <span>{sprayBanner.text}</span>
        </div>

        {rescanDateLabel && (
          <div className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-sky-500/25 bg-sky-500/10 px-3.5 py-2.5 text-xs font-bold text-sky-900 dark:bg-sky-500/15 dark:text-sky-200">
            <CalendarClock className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>{t("scanner.rescanReminder", { date: rescanDateLabel })}</span>
          </div>
        )}
      </div>

      {/* Key Visible Leaf Indicators (Scannable Bullets) */}
      {report.symptoms.length > 0 && (
        <div className="mt-4 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
          <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            <Eye className="h-3.5 w-3.5 text-[#10B981]" />
            {t.scanner.symptomsTitle}
          </h4>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {report.symptoms.map((sym, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                <span>{sym}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Compare With Previous Scan (when a matching crop scan exists in history) */}
      {previousMatchingScan && (
        <div className="mt-3.5 rounded-2xl border border-white/60 bg-white/45 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/35">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#064E3B] transition hover:opacity-80 dark:text-emerald-300"
            >
              <GitCompare className="h-3.5 w-3.5 text-[#10B981]" />
              {showCompare ? t.scanner.hideCompare : t.scanner.compareLastScan}
            </button>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ring-1 ${
                comparisonDelta === "improved"
                  ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/30 dark:text-emerald-300"
                  : comparisonDelta === "worsened"
                    ? "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300"
                    : "bg-slate-500/10 text-slate-600 ring-slate-400/30 dark:text-slate-300"
              }`}
            >
              {comparisonDelta === "improved"
                ? t.scanner.severityImproved
                : comparisonDelta === "worsened"
                  ? t.scanner.severityWorsened
                  : t.scanner.severityUnchanged}
            </span>
          </div>

          {showCompare && (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/60 bg-white/70 p-2.5 dark:border-white/10 dark:bg-slate-900/60">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  <img
                    src={getOptimizedCloudinaryUrl(
                      previousMatchingScan.thumbnailUrl ||
                        previousMatchingScan.imageDataUrl,
                      240,
                      "fill"
                    )}
                    alt={previousMatchingScan.diseaseName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t.scanner.previousScanLabel}
                  </p>
                  <p className="truncate text-xs font-extrabold text-slate-800 dark:text-slate-100">
                    {previousMatchingScan.diseaseName}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {previousMatchingScan.isHealthy
                      ? t.scanner.healthStatusHealthy
                      : SEVERITY_LABELS[language][previousMatchingScan.severity] ??
                        previousMatchingScan.severity}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-2.5 dark:bg-emerald-500/15">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  <img
                    src={getOptimizedCloudinaryUrl(
                      report.thumbnailUrl || report.imageDataUrl,
                      240,
                      "fill"
                    )}
                    alt={report.diseaseName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                    {t.scanner.currentScanLabel}
                  </p>
                  <p className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-50">
                    {report.diseaseName}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {report.isHealthy ? t.scanner.healthStatusHealthy : severityLabel}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive Treatment Tabs: Organic | Chemical | Prevention */}
      <div
        role="tablist"
        aria-label={t.scanner.tabTreatment}
        className="mt-5 grid grid-cols-3 gap-1 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-1 dark:border-emerald-400/15 dark:bg-[#0D1512]"
      >
        {(
          [
            { id: "organic", label: t.scanner.organicTab, Icon: Leaf },
            { id: "chemical", label: t.scanner.chemicalTab, Icon: FlaskConical },
            { id: "prevention", label: t.scanner.tabPrevention, Icon: ShieldCheck },
          ] as const
        ).map(({ id, label, Icon }) => {
          const isActive = treatmentTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTreatmentTab(id)}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 ${
                isActive
                  ? id === "chemical"
                    ? "bg-amber-600 text-white shadow-xs dark:bg-amber-500"
                    : "bg-white text-[#064E3B] shadow-xs ring-1 ring-emerald-900/10 dark:bg-[#131E1A] dark:text-emerald-300 dark:ring-emerald-400/20"
                  : "text-slate-600 hover:text-[#064E3B] dark:text-slate-400 dark:hover:text-emerald-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel: Organic Bio-Treatment */}
      {treatmentTab === "organic" && (
        <div className="mt-3 rounded-2xl bg-emerald-50/55 p-4 ring-1 ring-emerald-200/80 dark:bg-emerald-950/35 dark:ring-emerald-800/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
              <Leaf className="h-4 w-4 text-[#10B981]" />
              {t.scanner.organicTab}
            </h4>
            {report.organicDetails?.safetyNote && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] dark:text-emerald-200">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                {report.organicDetails.safetyNote}
              </span>
            )}
          </div>

          {(report.organicDetails?.activeAgent ||
            report.organicDetails?.dosagePerLiter ||
            report.organicDetails?.dosagePerAcre ||
            report.organicDetails?.interval) && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {report.organicDetails?.activeAgent && (
                <div className="rounded-xl border border-emerald-500/20 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.activeAgentLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {report.organicDetails.activeAgent}
                  </p>
                </div>
              )}
              {report.organicDetails?.dosagePerLiter && (
                <div className="rounded-xl border border-emerald-500/20 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.dosagePerLiterLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-[#064E3B] dark:text-emerald-300">
                    {report.organicDetails.dosagePerLiter}
                  </p>
                </div>
              )}
              {report.organicDetails?.dosagePerAcre && (
                <div className="rounded-xl border border-emerald-500/20 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.dosagePerAcreLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {report.organicDetails.dosagePerAcre}
                  </p>
                </div>
              )}
              {report.organicDetails?.interval && (
                <div className="rounded-xl border border-emerald-500/20 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.intervalLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {report.organicDetails.interval}
                  </p>
                </div>
              )}
            </div>
          )}

          <ul className="mt-3 space-y-2">
            {report.organicTreatment.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-sm"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-emerald-300 dark:ring-emerald-800">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tab Panel: Chemical Treatment + PHI Warning */}
      {treatmentTab === "chemical" && (
        <div className="mt-3 rounded-2xl bg-amber-50/55 p-4 ring-1 ring-amber-200/80 dark:bg-amber-950/35 dark:ring-amber-800/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-amber-300">
              <FlaskConical className="h-4 w-4 text-[#D97706]" />
              {t.scanner.chemicalTab}
            </h4>
            {report.chemicalTreatment.phiWarning && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-800 ring-1 ring-rose-500/30 dark:text-rose-200">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                {t.scanner.phiBadgeLabel}: {report.chemicalTreatment.phiWarning}
              </span>
            )}
          </div>

          {(report.chemicalTreatment.activeAgent ||
            report.chemicalTreatment.dosagePerLiter ||
            report.chemicalTreatment.dosagePerAcre ||
            report.chemicalTreatment.interval) && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {report.chemicalTreatment.activeAgent && (
                <div className="rounded-xl border border-amber-500/20 bg-white/85 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.activeAgentLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {report.chemicalTreatment.activeAgent}
                  </p>
                </div>
              )}
              {report.chemicalTreatment.dosagePerLiter && (
                <div className="rounded-xl border border-amber-500/20 bg-white/85 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.dosagePerLiterLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                    {report.chemicalTreatment.dosagePerLiter}
                  </p>
                </div>
              )}
              {report.chemicalTreatment.dosagePerAcre && (
                <div className="rounded-xl border border-amber-500/20 bg-white/85 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.dosagePerAcreLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {report.chemicalTreatment.dosagePerAcre}
                  </p>
                </div>
              )}
              {report.chemicalTreatment.interval && (
                <div className="rounded-xl border border-amber-500/20 bg-white/85 p-2.5 dark:border-white/10 dark:bg-[#111820]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.scanner.intervalLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {report.chemicalTreatment.interval}
                  </p>
                </div>
              )}
            </div>
          )}

          <ul className="mt-3 space-y-2">
            {report.chemicalTreatment.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-sm"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#D97706] ring-1 ring-amber-200 dark:bg-slate-900 dark:text-amber-300 dark:ring-amber-800">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-xl bg-white/80 p-3 text-xs leading-relaxed text-amber-950 ring-1 ring-amber-200 dark:bg-slate-900/80 dark:text-amber-200 dark:ring-amber-800">
            <strong className="font-bold">{t.scanner.dosageCaution}:</strong>{" "}
            {report.chemicalTreatment.caution}
          </div>
        </div>
      )}

      {/* Tab Panel: Prevention Tips */}
      {treatmentTab === "prevention" && (
        <div className="mt-3 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/60">
          <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            {t.scanner.preventionTab}
          </h4>
          <ul className="mt-2.5 space-y-2">
            {report.preventionSteps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Interactive Treatment Action Checklist + Quick Dosage & Khata Jump */}
      <div className="mt-4 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            <ListChecks className="h-4 w-4 text-[#10B981]" />
            {t.scanner.checklistTitle}
          </h4>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab("advisor");
                window.setTimeout(() => {
                  document
                    .getElementById("dosage-calculator-section")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 320);
              }}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-teal-600/25 bg-teal-500/10 px-2.5 py-1 text-[11px] font-bold text-teal-800 transition-colors hover:bg-teal-500/20 dark:border-teal-400/25 dark:text-teal-200"
            >
              <Calculator className="h-3 w-3 shrink-0" />
              <span>{t.scanner.calcSprayDosageBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const estInr = estimateSprayTreatmentCostInr(report);
                void addKhataEntry({
                  type: "expense",
                  crop: report.cropName,
                  category: "pesticide",
                  amount: estInr,
                  note: `${report.diseaseName} (${report.affectedPart || "leaf"})`,
                  entryDate: new Date().toISOString().slice(0, 10),
                });
                showToast(t.scanner.costLoggedKhataToast, "success");
              }}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-amber-600/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-500/20 dark:border-amber-400/25 dark:text-amber-200"
            >
              <BookOpenText className="h-3 w-3 shrink-0" />
              <span>{t.scanner.logCostKhataBtn}</span>
            </button>
          </div>
        </div>

        <ul className="mt-3 space-y-2">
          {(
            [
              { id: "isolate", label: t.scanner.checklistIsolate },
              { id: "spray", label: t.scanner.checklistFirstSpray },
              { id: "rescan", label: t.scanner.checklistRescan5Days },
            ] as const
          ).map((step) => {
            const done = Boolean(checklistState[step.id]);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggleChecklistStep(step.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                    done
                      ? "border-emerald-500/30 bg-emerald-500/12 text-slate-400 line-through dark:text-slate-500"
                      : "border-emerald-950/10 bg-white/85 text-slate-800 hover:border-emerald-500/35 dark:border-white/[0.12] dark:bg-[#111820] dark:text-slate-100"
                  }`}
                >
                  <span
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-md border-[1.5px] transition-colors ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 bg-white dark:border-white/25 dark:bg-[#182633]"
                    }`}
                  >
                    {done && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">{step.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Action Footer: Save, Ask AI, Share Report, Copy Plan */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={isSaved || saving}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.98] sm:text-sm ${
            isSaved
              ? "border border-emerald-300/60 bg-emerald-50/80 text-[#064E3B] ring-1 ring-inset ring-white/40 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-white/10"
              : "border border-emerald-950/15 bg-white/50 text-[#064E3B] shadow-[0_6px_20px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/40 hover:bg-white/75 dark:border-white/15 dark:bg-slate-900/50 dark:text-emerald-300 dark:ring-white/10 dark:hover:bg-slate-800/70"
          }`}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isSaved ? (
            <BookmarkCheck className="h-4 w-4 text-[#10B981]" />
          ) : (
            <BookmarkPlus className="h-4 w-4" />
          )}
          {isSaved ? t.scanner.saved : t.scanner.saveHistory}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            askFollowUpInChat(report);
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-[#064E3B]/90 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(6,78,59,0.28)] ring-1 ring-inset ring-white/20 backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-[#043b2d] active:scale-[0.98] dark:bg-emerald-600/90 dark:hover:bg-emerald-500 sm:text-sm"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {t.scanner.askCopilotMenu}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-500/85 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(16,185,129,0.28)] ring-1 ring-inset ring-white/25 backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-emerald-500 active:scale-[0.98] sm:text-sm"
        >
          <Share2 className="h-4 w-4" />
          {t.scanner.shareWhatsApp}
        </a>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => void handleCopyPlan()}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/45 bg-white/35 px-3 py-2.5 text-xs font-bold text-slate-800 shadow-[0_8px_22px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/35 backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-white/60 active:scale-[0.98] dark:border-white/15 dark:bg-slate-900/50 dark:text-slate-100 dark:ring-white/10 dark:hover:bg-slate-800/70"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#10B981]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span className="truncate">{copied ? t.scanner.copiedPlan : t.scanner.copyPlan}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const blob = new Blob([formattedShareText], {
                type: "text/plain;charset=utf-8",
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${(report.cropName || "leaf").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/45 bg-white/35 px-3 py-2.5 text-xs font-bold text-slate-800 shadow-[0_8px_22px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/35 backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-white/60 active:scale-[0.98] dark:border-white/15 dark:bg-slate-900/50 dark:text-slate-100 dark:ring-white/10 dark:hover:bg-slate-800/70"
          >
            <Download className="h-4 w-4 text-[#10B981]" />
            <span className="truncate">{t.scanner.saveSummary}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/45 bg-white/35 px-3 py-2.5 text-xs font-bold text-slate-800 shadow-[0_8px_22px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/35 backdrop-blur-xl transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-white/60 active:scale-[0.98] dark:border-white/15 dark:bg-slate-900/50 dark:text-slate-100 dark:ring-white/10 dark:hover:bg-slate-800/70"
          >
            <Printer className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            <span className="truncate">{t.scanner.printReportBtn}</span>
          </button>
        </div>
      </div>

      {(onResetScanner || onTryAnotherPhoto) && (
        <div className="mt-3 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-emerald-900/10 p-2 dark:from-emerald-950/60 dark:to-slate-900/70">
          <button
            type="button"
            onClick={onResetScanner ?? onTryAnotherPhoto}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-white/25 px-5 py-3 text-xs font-bold text-[#064E3B] shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/30 transition-[transform,background-color] duration-200 hover:bg-white/45 active:scale-[0.97] md:backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/45 dark:text-emerald-200 dark:ring-white/10 dark:hover:bg-slate-900/65 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4 shrink-0 text-[#10B981]" />
            <span>
              {t.scanner.scanAnotherLeaf} · {t.scanner.clearAndReset}
            </span>
          </button>
        </div>
      )}

      {/* Portal: Full-Screen Image Inspection Lightbox */}
      {isClient &&
        lightboxOpen &&
        fullImageSrc &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-glass-modal relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#0D131A] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold">
                    {report.cropName} — {report.diseaseName}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-300">
                    {report.confidence}% {t.scanner.shareConfidence} •{" "}
                    {report.isHealthy ? t.scanner.healthStatusHealthy : severityLabel} •{" "}
                    {new Date(report.timestamp).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label={t.common.dismiss}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 items-center justify-center overflow-auto bg-black/40 p-3">
                <img
                  src={fullImageSrc}
                  alt={`${report.cropName} — ${report.diseaseName}`}
                  className="max-h-[70dvh] max-w-full rounded-xl object-contain"
                />
              </div>

              <div className="border-t border-white/10 px-4 py-2 text-center text-[11px] font-medium text-slate-400">
                {t.scanner.lightboxHint}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import NextImage from "next/image";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FlaskConical,
  GitCompare,
  Leaf,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { TranslateResultBanner } from "@/components/common/TranslateResultBanner";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import {
  CONDITION_LABELS,
  getTargetLanguageLabel,
  SEVERITY_LABELS,
} from "@/lib/language";
import type { DiagnosisReport } from "@/lib/types";

export function DiagnosisReportCard({
  report,
  onTryAnotherPhoto,
  onResetScanner,
  onTranslated,
}: {
  report: DiagnosisReport;
  onTryAnotherPhoto?: () => void;
  onResetScanner?: () => void;
  onTranslated?: (translated: DiagnosisReport) => void;
}) {
  const { t, language, saveScan, savedScans, askFollowUpInChat, showToast, showError } =
    useApp();
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [activeTab, setActiveTab] = useState<"diagnosis" | "treatment" | "prevention">(
    "diagnosis"
  );
  const [treatmentMode, setTreatmentMode] = useState<"organic" | "chemical">(
    "organic"
  );
  const [showCompare, setShowCompare] = useState(false);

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
            {onTryAnotherPhoto && (
              <button
                type="button"
                onClick={onTryAnotherPhoto}
                className="mt-4 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-500/85 px-5 py-3 text-xs font-bold text-white shadow-[0_8px_24px_rgba(16,185,129,0.28)] ring-1 ring-inset ring-white/25 backdrop-blur-xl transition-all hover:bg-emerald-500 active:scale-[0.97] sm:text-sm"
              >
                <Camera className="h-4 w-4" />
                <span>{t.scanner.tryAnotherPhoto}</span>
              </button>
            )}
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
      {/* Header: Crop Name, Condition Type Badge, Diagnosis & Severity */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
              <Sprout className="h-3.5 w-3.5 text-[#10B981]" />
              {report.cropName}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${conditionStyles}`}
            >
              {conditionLabel}
            </span>
          </div>
          <h3 className="mt-2.5 text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {report.diseaseName}
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{report.summary}</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${severityStyles}`}
          >
            {report.isHealthy ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertOctagon className="h-3.5 w-3.5" />
            )}
            {report.isHealthy
              ? t.scanner.healthStatusHealthy
              : `${t.scanner.severity}: ${severityLabel}`}
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            {t.scanner.geminiVisionAi}
          </span>
        </div>
      </div>

      {/* Confidence % & Visual Affected Severity Gauge */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-600 dark:text-slate-400">{t.scanner.confidence}</span>
            <span className="text-[#064E3B] dark:text-emerald-300">{report.confidence}%</span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
            <motion.div
              key={`${report.id}-${report.confidence}`}
              initial={{ width: 0 }}
              animate={{ width: `${report.confidence}%` }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full rounded-full ${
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
                  className={`h-2.5 rounded-full transition-all duration-500 ${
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
                  <NextImage
                    src={getOptimizedCloudinaryUrl(previousMatchingScan.imageDataUrl, 160)}
                    alt={previousMatchingScan.diseaseName}
                    fill
                    sizes="48px"
                    unoptimized={previousMatchingScan.imageDataUrl.startsWith("data:")}
                    className="object-cover"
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
                  <NextImage
                    src={getOptimizedCloudinaryUrl(report.imageDataUrl, 160)}
                    alt={report.diseaseName}
                    fill
                    sizes="48px"
                    unoptimized={report.imageDataUrl.startsWith("data:")}
                    className="object-cover"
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

      {/* Segmented Tabs: Diagnosis | Immediate Treatment | Prevention Tips */}
      <div
        role="tablist"
        aria-label={t.scanner.tabDiagnosis}
        className="mt-5 grid grid-cols-3 gap-1 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-1 dark:border-emerald-400/15 dark:bg-[#0D1512]"
      >
        {(
          [
            { id: "diagnosis", label: t.scanner.tabDiagnosis, Icon: Eye },
            { id: "treatment", label: t.scanner.tabTreatment, Icon: FlaskConical },
            { id: "prevention", label: t.scanner.tabPrevention, Icon: ShieldCheck },
          ] as const
        ).map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition-all ${
                isActive
                  ? "bg-white text-[#064E3B] shadow-xs ring-1 ring-emerald-900/10 dark:bg-[#131E1A] dark:text-emerald-300 dark:ring-emerald-400/20"
                  : "text-slate-500 hover:text-[#064E3B] dark:text-slate-400 dark:hover:text-emerald-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel: Diagnosis (Visual Symptoms) */}
      {activeTab === "diagnosis" && (
        <div className="mt-4 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
          <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            <Eye className="h-3.5 w-3.5 text-[#10B981]" />
            {t.scanner.symptomsTitle}
          </h4>
          <ul className="mt-2.5 space-y-2">
            {report.symptoms.map((sym, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                <span>{sym}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tab Panel: Immediate Treatment (Organic vs. Chemical Toggle) */}
      {activeTab === "treatment" && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/60 bg-white/50 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/45">
            <button
              type="button"
              onClick={() => setTreatmentMode("organic")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-all ${
                treatmentMode === "organic"
                  ? "bg-emerald-600 text-white shadow-xs dark:bg-emerald-500"
                  : "text-slate-600 hover:text-[#064E3B] dark:text-slate-300"
              }`}
            >
              <Leaf className="h-3.5 w-3.5" />
              <span className="truncate">{t.scanner.organicTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setTreatmentMode("chemical")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-all ${
                treatmentMode === "chemical"
                  ? "bg-amber-600 text-white shadow-xs dark:bg-amber-500"
                  : "text-slate-600 hover:text-amber-700 dark:text-slate-300"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span className="truncate">{t.scanner.chemicalTab}</span>
            </button>
          </div>

          {treatmentMode === "organic" ? (
            <div className="rounded-2xl bg-emerald-50/55 p-4 ring-1 ring-emerald-200/80 dark:bg-emerald-950/35 dark:ring-emerald-800/70">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                <Leaf className="h-4 w-4 text-[#10B981]" />
                {t.scanner.organicTab}
              </h4>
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
          ) : (
            <div className="rounded-2xl bg-amber-50/55 p-4 ring-1 ring-amber-200/80 dark:bg-amber-950/35 dark:ring-amber-800/70">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-amber-300">
                <FlaskConical className="h-4 w-4 text-[#D97706]" />
                {t.scanner.chemicalTab}
              </h4>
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
        </div>
      )}

      {/* Tab Panel: Prevention Tips */}
      {activeTab === "prevention" && (
        <div className="mt-4 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/60">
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

      {/* Action Footer: Save, Ask AI, Share Report, Copy Plan */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={isSaved || saving}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold backdrop-blur-xl transition-all active:scale-[0.98] sm:text-sm ${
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
          onClick={() => askFollowUpInChat(report)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-[#064E3B]/90 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(6,78,59,0.28)] ring-1 ring-inset ring-white/20 backdrop-blur-xl transition-all hover:bg-[#043b2d] active:scale-[0.98] dark:bg-emerald-600/90 dark:hover:bg-emerald-500 sm:text-sm"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {t.scanner.askFollowup}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-500/85 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(16,185,129,0.28)] ring-1 ring-inset ring-white/25 backdrop-blur-xl transition-all hover:bg-emerald-500 active:scale-[0.98] sm:text-sm"
        >
          <Share2 className="h-4 w-4" />
          {t.scanner.shareWhatsApp}
        </a>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleCopyPlan()}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/45 bg-white/35 px-3 py-2.5 text-xs font-bold text-slate-800 shadow-[0_8px_22px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/35 backdrop-blur-xl transition-all hover:bg-white/60 active:scale-[0.98] dark:border-white/15 dark:bg-slate-900/50 dark:text-slate-100 dark:ring-white/10 dark:hover:bg-slate-800/70"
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
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/45 bg-white/35 px-3 py-2.5 text-xs font-bold text-slate-800 shadow-[0_8px_22px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/35 backdrop-blur-xl transition-all hover:bg-white/60 active:scale-[0.98] dark:border-white/15 dark:bg-slate-900/50 dark:text-slate-100 dark:ring-white/10 dark:hover:bg-slate-800/70"
          >
            <Download className="h-4 w-4 text-[#10B981]" />
            <span className="truncate">{t.scanner.saveSummary}</span>
          </button>
        </div>
      </div>

      {(onResetScanner || onTryAnotherPhoto) && (
        <div className="mt-3 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-emerald-900/10 p-2 dark:from-emerald-950/60 dark:to-slate-900/70">
          <button
            type="button"
            onClick={onResetScanner ?? onTryAnotherPhoto}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-white/25 px-5 py-3 text-xs font-bold text-[#064E3B] shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/30 backdrop-blur-xl transition-all hover:bg-white/45 active:scale-[0.97] dark:border-white/15 dark:bg-slate-900/45 dark:text-emerald-200 dark:ring-white/10 dark:hover:bg-slate-900/65 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4 shrink-0 text-[#10B981]" />
            <span>
              {t.scanner.scanAnotherLeaf} · {t.scanner.clearAndReset}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

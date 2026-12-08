"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FlaskConical,
  Leaf,
  Loader2,
  MessageSquarePlus,
  Share2,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { DiagnosisReport } from "@/lib/types";

export function DiagnosisReportCard({
  report,
  onTryAnotherPhoto,
}: {
  report: DiagnosisReport;
  onTryAnotherPhoto?: () => void;
}) {
  const { t, saveScan, savedScans, askFollowUpInChat, showToast } = useApp();
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Non-plant object detected (Stage 1 validation)
  if (report.isPlant === false) {
    const objectLabel = report.detectedObject || "a non-plant object";
    return (
      <div className="rounded-2xl bg-amber-50 p-6 shadow-sm ring-1 ring-amber-200 dark:bg-amber-950/50 dark:ring-amber-800">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D97706] text-white shadow-xs">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
              Not a Plant Leaf
            </span>
            <h3 className="mt-2 text-lg font-extrabold text-amber-950 dark:text-amber-100">
              Non-Plant Image Detected ({objectLabel})
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
              {report.nonPlantMessage ||
                `This looks like ${objectLabel}, not a plant leaf. Please upload a clear photo of a crop leaf for diagnosis.`}
            </p>
            {onTryAnotherPhoto && (
              <button
                type="button"
                onClick={onTryAnotherPhoto}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#064E3B] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] sm:text-sm"
              >
                <Camera className="h-4 w-4 text-[#10B981]" />
                Try Another Photo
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

  const formattedShareText = [
    `*AgriSmart AI Leaf Diagnosis*`,
    `Crop: ${report.cropName}`,
    `Condition Type: ${report.conditionType}`,
    `Diagnosis: ${report.diseaseName}`,
    `Severity: ${report.severity} (${report.confidence}% confidence)`,
    ``,
    `Summary: ${report.summary}`,
    ``,
    `What AI Spotted:`,
    ...report.symptoms.map((s) => `• ${s}`),
    ``,
    `Organic Remedy:`,
    ...report.organicTreatment.map((s, i) => `${i + 1}. ${s}`),
    ``,
    `Chemical Treatment:`,
    ...report.chemicalTreatment.steps.map((s, i) => `${i + 1}. ${s}`),
    `Caution: ${report.chemicalTreatment.caution}`,
    ``,
    `Prevention Tips:`,
    ...report.preventionSteps.map((s) => `• ${s}`),
  ].join("\n");

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(formattedShareText)}`;

  const handleCopyPlan = async () => {
    try {
      await navigator.clipboard.writeText(formattedShareText);
      setCopied(true);
      showToast("Treatment plan copied to clipboard", "success");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast("Could not copy automatically. Use Share on WhatsApp.", "error");
    }
  };

  const severityStyles =
    report.severity === "Critical"
      ? "bg-red-50 text-[#DC2626] ring-1 ring-red-200"
      : report.severity === "Moderate"
        ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200"
        : "bg-emerald-50 text-[#10B981] ring-1 ring-emerald-200";

  const conditionStyles =
    report.conditionType === "Healthy"
      ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200"
      : report.conditionType === "Pest Infestation"
        ? "bg-red-50 text-red-900 ring-1 ring-red-200"
        : report.conditionType === "Nutrient Deficiency"
          ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
          : "bg-slate-100 text-slate-800 ring-1 ring-slate-200";

  return (
    <div className="animate-fade-slide-up rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm dark:border-emerald-400/15 dark:bg-[#131E1A] sm:p-6">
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
              {report.conditionType}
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
            {t.scanner.severity}: {report.severity}
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            Gemini Vision AI
          </span>
        </div>
      </div>

      {/* Confidence % Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-600 dark:text-slate-400">{t.scanner.confidence}</span>
          <span className="text-[#064E3B] dark:text-emerald-300">{report.confidence}%</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              report.isHealthy ? "bg-[#10B981]" : "bg-[#064E3B]"
            }`}
            style={{ width: `${report.confidence}%` }}
          />
        </div>
      </div>

      {/* What AI Spotted */}
      <div className="mt-5 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
        <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
          <Eye className="h-3.5 w-3.5 text-[#10B981]" />
          What AI Spotted
        </h4>
        <ul className="mt-2.5 space-y-1.5">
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

      {/* Side-by-Side Organic Remedy & Chemical Treatment Cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-emerald-50/50 p-4 ring-1 ring-emerald-200/80 dark:bg-emerald-950/35 dark:ring-emerald-800/70">
          <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            <Leaf className="h-4 w-4 text-[#10B981]" />
            Organic Remedy
          </h4>
          <ul className="mt-3 space-y-2">
            {report.organicTreatment.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-emerald-300 dark:ring-emerald-800">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-amber-50/50 p-4 ring-1 ring-amber-200/80 dark:bg-amber-950/35 dark:ring-amber-800/70">
          <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-amber-300">
            <FlaskConical className="h-4 w-4 text-[#D97706]" />
            Chemical Treatment
          </h4>
          <ul className="mt-3 space-y-2">
            {report.chemicalTreatment.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#D97706] ring-1 ring-amber-200 dark:bg-slate-900 dark:text-amber-300 dark:ring-amber-800">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-lg bg-white/80 p-2.5 text-[11px] leading-relaxed text-amber-950 ring-1 ring-amber-200 dark:bg-slate-900/80 dark:text-amber-200 dark:ring-amber-800">
            <strong className="font-bold">{t.scanner.dosageCaution}:</strong>{" "}
            {report.chemicalTreatment.caution}
          </div>
        </div>
      </div>

      {/* Prevention Tips */}
      <div className="mt-4 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/60">
        <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 text-[#10B981]" />
          Prevention Tips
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

      {/* Action Footer: Save, Ask AI, Share on WhatsApp, Copy Plan */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={isSaved || saving}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            isSaved
              ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800"
              : "bg-white text-[#064E3B] ring-1 ring-[#064E3B] hover:bg-emerald-50 dark:bg-slate-900 dark:text-emerald-300 dark:ring-emerald-600 dark:hover:bg-slate-800"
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
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] sm:text-sm"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {t.scanner.askFollowup}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-600 sm:text-sm"
        >
          <Share2 className="h-4 w-4" />
          Share on WhatsApp
        </a>

        <button
          type="button"
          onClick={() => void handleCopyPlan()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#10B981]" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {copied ? "Copied Plan" : "Copy Treatment Plan"}
        </button>
      </div>
    </div>
  );
}

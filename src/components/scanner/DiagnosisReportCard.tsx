"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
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

export function DiagnosisReportCard({ report }: { report: DiagnosisReport }) {
  const { t, saveScan, savedScans, askFollowUpInChat, showToast } = useApp();
  const [activePlanTab, setActivePlanTab] = useState<
    "organic" | "chemical" | "prevention"
  >("organic");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const isSaved = savedScans.some((item) => item.id === report.id);

  const handleSave = async () => {
    setSaving(true);
    await saveScan(report);
    setSaving(false);
  };

  const formattedShareText = [
    `*AgriSmart AI Leaf Diagnosis*`,
    `Crop: ${report.cropName}`,
    `Condition: ${report.diseaseName}`,
    `Severity: ${report.severity} (${report.confidence}% confidence)`,
    ``,
    `Summary: ${report.summary}`,
    ``,
    `Organic Treatment:`,
    ...report.organicTreatment.map((s, i) => `${i + 1}. ${s}`),
    ``,
    `Chemical Treatment:`,
    ...report.chemicalTreatment.steps.map((s, i) => `${i + 1}. ${s}`),
    `Caution: ${report.chemicalTreatment.caution}`,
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

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold text-[#064E3B]">
            <Sprout className="h-3.5 w-3.5 text-[#10B981]" />
            {report.cropName}
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-slate-900">
            {report.diseaseName}
          </h3>
          <p className="mt-1 text-sm text-slate-600">{report.summary}</p>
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

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-600">{t.scanner.confidence}</span>
          <span className="text-[#064E3B]">{report.confidence}%</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              report.isHealthy ? "bg-[#10B981]" : "bg-[#064E3B]"
            }`}
            style={{ width: `${report.confidence}%` }}
          />
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#064E3B]">
          {t.scanner.symptomsTitle}
        </h4>
        <ul className="mt-2.5 space-y-1.5">
          {report.symptoms.map((sym, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 sm:text-sm"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
              <span>{sym}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5">
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
          {[
            { id: "organic" as const, label: t.scanner.organicTab, icon: Leaf },
            {
              id: "chemical" as const,
              label: t.scanner.chemicalTab,
              icon: FlaskConical,
            },
            {
              id: "prevention" as const,
              label: t.scanner.preventionTab,
              icon: ShieldCheck,
            },
          ].map(({ id, label, icon: Icon }) => {
            const active = activePlanTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActivePlanTab(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#064E3B] text-white shadow-xs"
                    : "text-slate-600 hover:bg-white/70"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-xl bg-white p-4 ring-1 ring-slate-200/80">
          {activePlanTab === "organic" && (
            <ul className="space-y-2.5">
              {report.organicTreatment.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800 sm:text-sm"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-[#064E3B]">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          )}

          {activePlanTab === "chemical" && (
            <div className="space-y-3">
              <ul className="space-y-2.5">
                {report.chemicalTreatment.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800 sm:text-sm"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-[11px] font-bold text-[#D97706]">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950 ring-1 ring-amber-200">
                <p className="font-bold">{t.scanner.dosageCaution}</p>
                <p className="mt-0.5 leading-relaxed">
                  {report.chemicalTreatment.caution}
                </p>
              </div>
            </div>
          )}

          {activePlanTab === "prevention" && (
            <ul className="space-y-2.5">
              {report.preventionSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800 sm:text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Action Footer: Save, Ask AI, WhatsApp Share, Copy Plan */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={isSaved || saving}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            isSaved
              ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200"
              : "bg-white text-[#064E3B] ring-1 ring-[#064E3B] hover:bg-emerald-50"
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
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200 sm:text-sm"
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

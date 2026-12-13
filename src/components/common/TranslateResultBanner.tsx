"use client";

import React from "react";
import { Languages, Loader2 } from "lucide-react";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { Language } from "@/lib/types";

export function TranslateResultBanner({
  sourceLanguage,
  targetLanguage,
  translating,
  onTranslate,
  subject = "result",
}: {
  sourceLanguage: Language;
  targetLanguage: Language;
  translating: boolean;
  onTranslate: () => void;
  subject?: "report" | "plan" | "result";
}) {
  const sourceLabel = LANGUAGE_LABELS[sourceLanguage].native;
  const targetLabel = LANGUAGE_LABELS[targetLanguage].native;

  const statusText =
    targetLanguage === "hi"
      ? subject === "plan"
        ? `यह फसल योजना ${sourceLabel} में है`
        : `यह रिपोर्ट ${sourceLabel} में है`
      : targetLanguage === "bn"
        ? subject === "plan"
          ? `এই ফসল পরিকল্পনাটি ${sourceLabel} ভাষায় রয়েছে`
          : `এই রিপোর্টটি ${sourceLabel} ভাষায় রয়েছে`
        : subject === "plan"
          ? `This crop plan is in ${sourceLabel}`
          : `This report is in ${sourceLabel}`;

  const buttonText =
    targetLanguage === "hi"
      ? `${targetLabel} में अनुवाद करें`
      : targetLanguage === "bn"
        ? `${targetLabel}-এ অনুবাদ করুন`
        : `Translate result to ${targetLabel}`;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/15 bg-emerald-50/70 px-3.5 py-2.5 text-xs dark:border-emerald-400/20 dark:bg-emerald-950/50">
      <span className="font-semibold text-[#064E3B] dark:text-emerald-200">
        {statusText}
      </span>
      <button
        type="button"
        disabled={translating}
        onClick={onTranslate}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        {translating ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Languages className="h-3.5 w-3.5" />
        )}
        {buttonText}
      </button>
    </div>
  );
}

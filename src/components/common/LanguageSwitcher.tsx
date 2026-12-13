"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { Language } from "@/lib/types";

export function LanguageSwitcher({
  compactMobile = false,
  toastOnSwitch = true,
  tallTouch = false,
}: {
  compactMobile?: boolean;
  toastOnSwitch?: boolean;
  tallTouch?: boolean;
}) {
  const { language, setLanguage, showToast, t } = useApp();

  return (
    <div
      className="flex items-center rounded-xl border border-emerald-900/10 bg-white p-0.5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#10B981] sm:block" />
      {(Object.keys(LANGUAGE_LABELS) as Language[]).map((langKey) => {
        const active = language === langKey;
        return (
          <button
            key={langKey}
            type="button"
            onClick={() => {
              setLanguage(langKey);
              if (toastOnSwitch) {
                showToast(
                  t("common.languageSwitched", {
                    lang: LANGUAGE_LABELS[langKey].native,
                  }),
                  "info"
                );
              }
            }}
            className={`inline-flex items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-all ${
              tallTouch ? "min-h-[44px]" : "py-1"
            } ${
              active
                ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {compactMobile ? (
              <>
                <span className="sm:hidden">{LANGUAGE_LABELS[langKey].code}</span>
                <span className="hidden sm:inline">
                  {LANGUAGE_LABELS[langKey].native}
                </span>
              </>
            ) : (
              <span>{LANGUAGE_LABELS[langKey].native}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

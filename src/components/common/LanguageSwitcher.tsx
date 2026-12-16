"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { Language } from "@/lib/types";

export function LanguageSwitcher({
  compactMobile = false,
  singlePillMobile = false,
  toastOnSwitch = true,
  tallTouch = false,
}: {
  compactMobile?: boolean;
  singlePillMobile?: boolean;
  toastOnSwitch?: boolean;
  tallTouch?: boolean;
}) {
  const { language, setLanguage, showToast, t } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const selectLang = (langKey: Language) => {
    setLanguage(langKey);
    setMenuOpen(false);
    if (toastOnSwitch) {
      showToast(
        t("common.languageSwitched", {
          lang: LANGUAGE_LABELS[langKey].native,
        }),
        "info"
      );
    }
  };

  if (singlePillMobile) {
    return (
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Select language"
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-emerald-950/12 bg-white px-2.5 text-xs font-extrabold text-slate-800 shadow-xs transition-colors active:scale-95 dark:border-white/12 dark:bg-[#1A2430] dark:text-slate-100"
        >
          <span>{LANGUAGE_LABELS[language].code}</span>
          <ChevronDown
            className={`h-3 w-3 opacity-65 transition-transform duration-150 ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-11 z-50 w-36 overflow-hidden rounded-2xl border border-emerald-950/15 bg-white/95 p-1 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#111820]/98"
          >
            {(Object.keys(LANGUAGE_LABELS) as Language[]).map((langKey) => {
              const active = language === langKey;
              return (
                <button
                  key={langKey}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => selectLang(langKey)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                      : "text-slate-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  <span>{LANGUAGE_LABELS[langKey].native}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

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
            onClick={() => selectLang(langKey)}
            className={`inline-flex items-center justify-center rounded-lg text-xs font-semibold transition-[transform,opacity,background-color,border-color,color] duration-200 ${
              compactMobile ? "px-2 sm:px-2.5" : "px-2.5"
            } ${tallTouch ? "min-h-[44px]" : "py-1"} ${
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

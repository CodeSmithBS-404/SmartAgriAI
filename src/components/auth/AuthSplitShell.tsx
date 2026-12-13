"use client";

import React from "react";
import {
  Languages,
  Moon,
  ScanLine,
  Sparkles,
  Sprout,
  Sun,
  Warehouse,
} from "lucide-react";
import {
  LeafSproutFlourish,
  WheatStalkFlourish,
} from "@/components/common/BotanicalAccents";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useApp } from "@/context/AppContext";

interface AuthSplitShellProps {
  tagline: string;
  children: React.ReactNode;
}

export function AuthSplitShell({ tagline, children }: AuthSplitShellProps) {
  const { theme, toggleTheme, t } = useApp();

  const features = [
    {
      Icon: ScanLine,
      title: t.auth.feature1Title,
      desc: t.auth.feature1Desc,
    },
    {
      Icon: Warehouse,
      title: t.auth.feature2Title,
      desc: t.auth.feature2Desc,
    },
    {
      Icon: Languages,
      title: t.auth.feature3Title,
      desc: t.auth.feature3Desc,
    },
  ];

  return (
    <div className="relative flex min-h-[100dvh] max-w-full items-center justify-center overflow-x-hidden bg-transparent px-4 py-6 sm:px-6">
      {/* Subtle Botanical Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl dark:bg-teal-600/10"
      />

      <div className="animate-fade-slide-up relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-emerald-950/10 bg-white/75 shadow-[0_16px_48px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/60 dark:ring-1 dark:ring-inset dark:ring-white/5 dark:shadow-[0_20px_54px_rgba(0,0,0,0.5)] md:grid-cols-12">
        {/* Desktop Botanical Brand Showcase */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#043B2D] p-8 text-white md:col-span-6 md:flex lg:p-9">
          <WheatStalkFlourish
            sway
            className="absolute -bottom-6 -right-6 h-48 w-40 text-emerald-300 opacity-15"
          />
          <LeafSproutFlourish className="absolute -left-4 top-20 h-28 w-28 text-emerald-200 opacity-10" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-300/25">
              <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
              {t.auth.showcaseBadge}
            </div>

            <h2 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-white lg:text-3xl">
              {t.auth.showcaseHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/85">
              {t.auth.showcaseDesc}
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-3">
            {features.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="text-xs text-emerald-100/80">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Auth Form Side */}
        <div className="relative min-w-0 p-5 sm:p-8 md:col-span-6 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600">
                <Sprout className="h-6 w-6 text-[#10B981] dark:text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                  SmartAgri AI
                </h1>
                <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                  {tagline}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <LanguageSwitcher compactMobile tallTouch toastOnSwitch={false} />
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark" ? t.common.switchToLight : t.common.switchToDark
                }
                className="relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] text-[#064E3B] transition-all duration-300 hover:bg-emerald-50 active:scale-[0.95] dark:border-white/15 dark:text-amber-300 dark:hover:bg-slate-800"
              >
                <Sun
                  className={`absolute h-4 w-4 transition-all duration-300 ${
                    theme === "dark"
                      ? "rotate-0 scale-100 opacity-100"
                      : "-rotate-90 scale-50 opacity-0"
                  }`}
                />
                <Moon
                  className={`absolute h-4 w-4 transition-all duration-300 ${
                    theme === "dark"
                      ? "rotate-90 scale-50 opacity-0"
                      : "rotate-0 scale-100 opacity-100"
                  }`}
                />
              </button>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import {
  Languages,
  Moon,
  ScanLine,
  Sparkles,
  Sprout,
  Sun,
  Warehouse,
} from "lucide-react";
import { HeroPaddyCluster } from "@/components/common/BotanicalAccents";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useApp } from "@/context/AppContext";

interface AuthSplitShellProps {
  tagline: string;
  children: React.ReactNode;
}

export function AuthSplitShell({ tagline, children }: AuthSplitShellProps) {
  const pathname = usePathname();
  const isSignup = pathname?.startsWith("/signup");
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
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100dvh] max-w-full flex-col items-center justify-center overflow-x-hidden bg-[#EAF3ED] px-4 py-6 text-slate-900 dark:bg-[#070B0E] dark:text-slate-50 sm:px-6 lg:py-10">
        {/* Single Calm Atmospheric Backdrop (zero jittery blobs) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-emerald-400/18 blur-3xl dark:bg-emerald-500/10" />
          <div className="absolute -bottom-28 -right-24 h-[460px] w-[460px] rounded-full bg-teal-300/18 blur-3xl dark:bg-teal-500/10" />
          <svg
            viewBox="0 0 1440 600"
            fill="none"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-[280px] w-full text-emerald-700 opacity-[0.07] dark:text-emerald-400 dark:opacity-[0.06]"
          >
            <path
              d="M0 420 C360 320, 720 500, 1080 390 C1260 336, 1360 350, 1440 370"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M0 490 C320 400, 760 540, 1140 445 C1290 410, 1380 420, 1440 435"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Clean Top-Right Language + Light/Dark Theme Pill Bar */}
        <div className="relative z-10 mb-4 flex w-full max-w-5xl items-center justify-between gap-3 sm:justify-end">
          <div className="flex min-w-0 items-center gap-2 sm:hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#064E3B] to-[#10B981] text-white shadow-xs">
              <Sprout className="h-4 w-4" />
            </div>
            <span className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
              {t.appName}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-full border border-emerald-950/10 bg-white/85 p-1 shadow-sm backdrop-blur-md dark:border-white/[0.12] dark:bg-[#111820]/90">
            <LanguageSwitcher compactMobile toastOnSwitch={false} />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? t.common.switchToLight
                  : t.common.switchToDark
              }
              className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-[var(--input-bg)] text-slate-700 transition-colors duration-200 hover:bg-emerald-50 active:scale-[0.96] dark:border-white/[0.15] dark:text-amber-300 dark:hover:bg-white/10"
            >
              <Sun
                className={`absolute h-4 w-4 transition-transform duration-300 ${
                  theme === "dark"
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-50 opacity-0"
                }`}
              />
              <Moon
                className={`absolute h-4 w-4 transition-transform duration-300 ${
                  theme === "dark"
                    ? "rotate-90 scale-50 opacity-0"
                    : "rotate-0 scale-100 opacity-100"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="relative z-10 flex w-full max-w-5xl flex-col items-stretch gap-5 rounded-[32px] lg:flex-row">
          {/* Left Brand Panel (48% desktop) */}
          <aside className="relative hidden flex-col justify-between overflow-hidden rounded-[28px] border border-emerald-300/25 bg-gradient-to-br from-[#064E3B] via-[#0B5D47] to-[#06362A] p-8 text-white shadow-2xl dark:border-white/10 dark:from-[#0A2F25] dark:via-[#08221D] dark:to-[#071112] lg:flex lg:w-[48%] lg:p-9">
            {/* Root-locked swaying paddy art + static solid bottom ground horizon */}
            <HeroPaddyCluster className="pointer-events-none absolute bottom-0 right-4 z-0 h-44 w-64 text-emerald-200/30 [overflow:visible]" />
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-3 border-b-[3px] border-emerald-300/30 bg-gradient-to-t from-emerald-950/60 to-transparent" />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-white/15 text-emerald-200 ring-1 ring-white/25 backdrop-blur-md">
                  <Sprout className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-lg font-extrabold tracking-tight text-white">
                    {t.appName}
                  </p>
                  <p className="text-xs font-medium text-emerald-100/80">
                    {t.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-100 ring-1 ring-white/20">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                {t.auth.showcaseBadge}
              </div>

              <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-white lg:text-3xl">
                {t.auth.showcaseHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-emerald-100/85">
                {t.auth.showcaseDesc}
              </p>
            </div>

            <div className="relative z-10 mt-8 space-y-2.5">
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
                    <p className="text-xs leading-snug text-emerald-100/80">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Right Auth Panel (52% desktop) */}
          <div className="relative w-full min-w-0 rounded-[28px] border border-slate-200/80 bg-white/95 p-7 shadow-2xl dark:border-white/12 dark:bg-[#111820]/95 sm:p-10 lg:w-[52%]">
            {/* Brand Header inside Auth Card */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#064E3B] to-[#10B981] text-white shadow-xs sm:flex lg:hidden">
                  <Sprout className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {tagline}
                  </p>
                </div>
              </div>
            </div>

            {/* Sliding Sign In / Create Account Capsule Toggle (rounded-full) */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-4 grid grid-cols-2 rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.12] dark:bg-[#1A2430]"
            >
              <Link
                href="/login"
                role="tab"
                aria-selected={!isSignup}
                className={`relative flex min-h-[42px] items-center justify-center rounded-full px-3 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                  !isSignup
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {!isSignup && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 shadow-sm dark:from-emerald-600 dark:to-teal-600"
                  />
                )}
                <span className="relative z-10">{t.auth.tabSignIn}</span>
              </Link>

              <Link
                href="/signup"
                role="tab"
                aria-selected={isSignup}
                className={`relative flex min-h-[42px] items-center justify-center rounded-full px-3 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                  isSignup
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {isSignup && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 shadow-sm dark:from-emerald-600 dark:to-teal-600"
                  />
                )}
                <span className="relative z-10">{t.auth.tabCreateAccount}</span>
              </Link>
            </div>

            {children}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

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
      <div className="relative flex min-h-[100dvh] max-w-full items-center justify-center overflow-x-hidden bg-[#EAF3ED] px-4 py-6 text-slate-900 dark:bg-[#070B0E] dark:text-slate-50 sm:px-6 lg:py-10">
        {/* Single Calm Atmospheric Backdrop (no erratic/clipped overlays) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="animate-auth-breathe absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/12" />
          <div
            className="animate-auth-breathe absolute -bottom-28 -right-24 h-[460px] w-[460px] rounded-full bg-teal-300/20 blur-3xl dark:bg-teal-500/12"
            style={{ animationDelay: "3.5s" }}
          />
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

        <div className="relative z-10 grid w-full max-w-5xl items-stretch gap-5 md:grid-cols-12">
          {/* Desktop Botanical Showcase (hidden on mobile < md) */}
          <aside className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-emerald-300/25 bg-gradient-to-br from-[#064E3B] via-[#0B5D47] to-[#06362A] p-8 text-white shadow-2xl dark:border-white/10 dark:from-[#0A2F25] dark:via-[#08221D] dark:to-[#071112] md:col-span-6 md:flex lg:p-9">
            {/* Unclipped bottom-anchored swaying paddy art */}
            <HeroPaddyCluster className="pointer-events-none absolute bottom-0 right-4 z-0 h-44 w-64 text-emerald-200/30 [overflow:visible]" />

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

          {/* Elevated Auth Card */}
          <div className="relative min-w-0 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-2xl backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#111820]/95 sm:p-8 md:col-span-6 lg:p-9">
            {/* Top Utility Bar: Mobile Brand Header + Corner Language & Theme Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5 md:hidden">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#064E3B] to-[#10B981] text-white shadow-xs">
                  <Sprout className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-base font-extrabold text-slate-900 dark:text-slate-50">
                    {t.appName}
                  </h1>
                  <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {tagline}
                  </p>
                </div>
              </div>

              <div className="hidden min-w-0 md:block">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {tagline}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <LanguageSwitcher
                  compactMobile
                  tallTouch
                  toastOnSwitch={false}
                />
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={
                    theme === "dark"
                      ? t.common.switchToLight
                      : t.common.switchToDark
                  }
                  className="relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-[var(--input-bg)] text-slate-700 transition-colors duration-200 hover:bg-emerald-50 active:scale-[0.96] dark:border-white/[0.15] dark:text-amber-300 dark:hover:bg-white/10"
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

            {/* Sliding Sign In / Create Account Pill Toggle */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-5 grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/[0.10] dark:bg-[#1A2430]"
            >
              <Link
                href="/login"
                role="tab"
                aria-selected={!isSignup}
                className={`relative flex min-h-[40px] items-center justify-center rounded-xl px-3 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                  !isSignup
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {!isSignup && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#064E3B] to-teal-700 shadow-sm dark:from-emerald-600 dark:to-teal-600"
                  />
                )}
                <span className="relative z-10">{t.auth.signInBtn}</span>
              </Link>

              <Link
                href="/signup"
                role="tab"
                aria-selected={isSignup}
                className={`relative flex min-h-[40px] items-center justify-center rounded-xl px-3 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                  isSignup
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {isSignup && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#064E3B] to-teal-700 shadow-sm dark:from-emerald-600 dark:to-teal-600"
                  />
                )}
                <span className="relative z-10">{t.auth.createAccountBtn}</span>
              </Link>
            </div>

            {children}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

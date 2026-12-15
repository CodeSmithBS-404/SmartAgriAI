"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import {
  CloudSun,
  Moon,
  ScanLine,
  Sparkles,
  Sprout,
  Sun,
  TrendingUp,
} from "lucide-react";
import { AgriMotionBackground } from "@/components/common/AgriMotionBackground";
import { HeroPaddyCluster } from "@/components/common/BotanicalAccents";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useApp } from "@/context/AppContext";
import type { TranslationHelper } from "@/lib/translations";

interface AuthSplitShellProps {
  tagline: string;
  children: React.ReactNode;
}

function buildShowcaseSlides(t: TranslationHelper) {
  return [
    {
      id: "mandi",
      Icon: TrendingUp,
      title: t.auth.carouselMandiTitle,
      desc: t.auth.carouselMandiDesc,
      badge: "+₹260/qtl",
      badgeClass: "bg-amber-400/20 text-amber-200 border-amber-300/30",
      previewTop: "Jyoti Potato • Panjipara",
      previewSub: "Bethuadahari APMC • ₹1,740/qtl (₹17.40/kg)",
    },
    {
      id: "vision",
      Icon: ScanLine,
      title: t.auth.carouselVisionTitle,
      desc: t.auth.carouselVisionDesc,
      badge: "96% Confidence",
      badgeClass: "bg-emerald-400/20 text-emerald-200 border-emerald-300/30",
      previewTop: "Paddy Leaf • Bacterial Blight",
      previewSub: "Organic + Copper spray plan synced",
    },
    {
      id: "weather",
      Icon: CloudSun,
      title: t.auth.carouselWeatherTitle,
      desc: t.auth.carouselWeatherDesc,
      badge: "Optimal • 18°C",
      badgeClass: "bg-teal-400/20 text-teal-200 border-teal-300/30",
      previewTop: "7-Day Spray & Cold Storage",
      previewSub: "6 km/h wind • Clear spray window",
    },
  ];
}

function useShowcaseCarousel(slideCount: number) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    if (carouselPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [carouselPaused, slideCount]);

  return { activeSlide, setActiveSlide, setCarouselPaused };
}

const MobileAuthShowcase = React.memo(function MobileAuthShowcase({
  tagline,
  t,
}: {
  tagline: string;
  t: TranslationHelper;
}) {
  const slides = buildShowcaseSlides(t);
  const { activeSlide, setActiveSlide, setCarouselPaused } = useShowcaseCarousel(
    slides.length
  );
  const mobileSlide = slides[activeSlide];
  const MobileSlideIcon = mobileSlide.Icon;

  return (
    <section
      onMouseEnter={() => setCarouselPaused(true)}
      onMouseLeave={() => setCarouselPaused(false)}
      className="relative mb-3.5 w-full overflow-hidden rounded-[26px] border border-emerald-300/25 bg-gradient-to-br from-[#064E3B] via-[#0B5D47] to-[#06362A] p-4 text-white shadow-xl dark:border-white/12 dark:from-[#0A2F25] dark:via-[#08221D] dark:to-[#071112] lg:hidden"
    >
      <HeroPaddyCluster className="pointer-events-none absolute bottom-0 right-1 z-0 h-24 w-36 text-emerald-200/[0.14] [overflow:visible]" />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-2 border-b-2 border-emerald-300/30 bg-gradient-to-t from-emerald-950/60 to-transparent" />

      <div className="relative z-10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
            <Sparkles className="h-3 w-3 shrink-0 text-emerald-300" />
            <span className="truncate">{tagline}</span>
          </div>
          <span className="relative z-10 shrink-0 rounded-full border border-white/20 bg-white/15 px-2 py-0.5 text-[10px] font-bold text-emerald-100">
            {activeSlide + 1} / {slides.length}
          </span>
        </div>

        <div
          key={mobileSlide.id}
          className="animate-slide-fade-in rounded-2xl border border-white/15 bg-white/12 p-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-emerald-200">
                <MobileSlideIcon className="h-4 w-4" />
              </span>
              <p className="text-xs font-extrabold leading-snug text-white">
                {mobileSlide.title}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${mobileSlide.badgeClass}`}
            >
              {mobileSlide.badge}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-snug text-emerald-100/90">
            {mobileSlide.previewTop} · {mobileSlide.previewSub}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3 pt-0.5">
          <div className="flex shrink-0 items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setCarouselPaused(true);
                  setActiveSlide(idx);
                }}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                  idx === activeSlide
                    ? "w-6 bg-emerald-300"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <p className="line-clamp-2 text-right text-[10px] font-medium leading-snug text-emerald-100/85">
            {mobileSlide.desc}
          </p>
        </div>
      </div>
    </section>
  );
});

const DesktopAuthShowcase = React.memo(function DesktopAuthShowcase({
  t,
}: {
  t: TranslationHelper;
}) {
  const slides = buildShowcaseSlides(t);
  const { activeSlide, setActiveSlide, setCarouselPaused } = useShowcaseCarousel(
    slides.length
  );

  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden rounded-[28px] border border-emerald-300/25 bg-gradient-to-br from-[#064E3B] via-[#0B5D47] to-[#06362A] p-8 text-white shadow-2xl dark:border-white/10 dark:from-[#0C2E26] dark:via-[#0A2220] dark:to-[#0B151E] lg:flex lg:w-[48%] lg:p-9">
      {/* Root-locked swaying paddy art + static solid bottom ground horizon */}
      <HeroPaddyCluster className="pointer-events-none absolute bottom-0 right-4 z-0 h-44 w-64 text-emerald-200/[0.14] [overflow:visible]" />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-3 border-b-[3px] border-emerald-300/30 bg-gradient-to-t from-emerald-950/60 to-transparent" />

      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-white/15 text-emerald-200 ring-1 ring-white/25">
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

      {/* Interactive Live Feature Showcase Carousel */}
      <div
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
        className="relative z-10 mt-8 space-y-3"
      >
        <div className="relative min-h-[174px] overflow-hidden rounded-3xl border border-white/20 bg-white/12 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)]">
          {slides.map((slide, idx) => {
            if (idx !== activeSlide) return null;
            const SlideIcon = slide.Icon;
            return (
              <div
                key={slide.id}
                className="animate-slide-fade-in space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-200 ring-1 ring-white/20">
                      {slide.id === "vision" ? (
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                          <circle cx="12" cy="12" r="2" fill="#6EE7B7" />
                          <circle
                            cx="12"
                            cy="12"
                            r="5.5"
                            stroke="#34D399"
                            strokeWidth="1.4"
                            strokeDasharray="2 2.4"
                          />
                          <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="#2DD4BF"
                            strokeWidth="1.2"
                            strokeDasharray="1.8 2.8"
                          />
                        </svg>
                      ) : (
                        <SlideIcon className="h-5 w-5" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-white">
                        {slide.title}
                      </p>
                      <p className="text-xs text-emerald-100/80">
                        {slide.desc}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${slide.badgeClass}`}
                  >
                    {slide.badge}
                  </span>
                </div>

                <div className="rounded-2xl border border-white/15 bg-black/22 px-3.5 py-2.5">
                  <p className="text-xs font-bold text-white">
                    {slide.previewTop}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-emerald-100/85">
                    {slide.previewSub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clickable Pill Indicators */}
        <div className="relative z-10 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={s.title}
                className={`h-2 rounded-full transition-[width,background-color] duration-300 ${
                  idx === activeSlide
                    ? "w-7 bg-emerald-300"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <span className="relative z-10 shrink-0 rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
            {activeSlide + 1} / {slides.length}
          </span>
        </div>
      </div>
    </aside>
  );
});

export function AuthSplitShell({ tagline, children }: AuthSplitShellProps) {
  const pathname = usePathname();
  const isSignup = pathname?.startsWith("/signup");
  const { theme, toggleTheme, t } = useApp();

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#EAF3ED] text-slate-900 dark:bg-[#0B151E] dark:text-slate-50">
        {/* Shared Full-Viewport Atmospheric Sky, Sun/Moon & Botanical Backdrop */}
        <AgriMotionBackground fullViewport />

        {/* Dedicated Scrollable Foreground Wrapper (zero mobile URL-bar jitter on bottom grass) */}
        <div className="relative z-10 flex h-full w-full flex-col items-center overflow-y-auto overflow-x-hidden overscroll-y-contain px-3.5 pt-4 pb-14 [-webkit-overflow-scrolling:touch] sm:px-6 lg:py-10">
          <div className="my-auto flex w-full max-w-5xl flex-col items-center">
            {/* Clean Top-Right Language + Light/Dark Theme Pill Bar */}
            <div className="mb-3.5 flex w-full items-center justify-between gap-2 lg:mb-4 lg:justify-end">
              <div className="flex min-w-0 items-center gap-2 lg:hidden">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#064E3B] to-[#10B981] text-white shadow-xs">
                  <Sprout className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-sm font-extrabold leading-tight text-slate-900 dark:text-slate-50">
                    {t.appName}
                  </span>
                  <span className="block text-[11px] font-semibold leading-tight text-slate-600 dark:text-slate-400">
                    {t.tagline}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-950/10 bg-white/[0.95] px-1.5 py-0.5 shadow-sm dark:border-white/[0.12] dark:bg-[#111820]/[0.96] sm:gap-1.5 sm:p-1">
                <LanguageSwitcher compactMobile toastOnSwitch={false} />
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={
                    theme === "dark"
                      ? t.common.switchToLight
                      : t.common.switchToDark
                  }
                  className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-[var(--input-bg)] text-slate-700 transition-colors duration-200 hover:bg-emerald-50 active:scale-[0.96] dark:border-white/[0.15] dark:text-amber-300 dark:hover:bg-white/10 sm:h-9 sm:w-9"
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

            {/* Memoized Mobile Hero Showcase (< lg) */}
            <MobileAuthShowcase tagline={tagline} t={t} />

            <div className="flex w-full flex-col items-stretch gap-5 rounded-[32px] lg:flex-row">
              {/* Memoized Desktop Brand Showcase (48% desktop) */}
              <DesktopAuthShowcase t={t} />

              {/* Right Auth Panel (52% desktop) — Crisp High-Craft Surface Without Backdrop Blur */}
              <div className="relative w-full min-w-0 rounded-[28px] border border-emerald-950/10 bg-white/[0.96] p-5 shadow-[0_20px_50px_-14px_rgba(6,78,59,0.16)] transition-colors duration-300 dark:border-white/14 dark:bg-[#111C26]/[0.96] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.72)] sm:p-8 lg:w-[52%] lg:p-10">
                <div className="hidden items-center justify-between gap-3 lg:mb-4 lg:flex">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {tagline}
                  </p>
                </div>

                {/* Sliding Sign In / Create Account Capsule Toggle (GPU translate3d thumb) */}
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="relative grid grid-cols-2 rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.12] dark:bg-[#182633]"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      transform: isSignup
                        ? "translate3d(100%, 0, 0)"
                        : "translate3d(0%, 0, 0)",
                    }}
                    className="pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 shadow-sm transition-transform duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] dark:from-emerald-600 dark:to-teal-600"
                  />
                  <Link
                    href="/login"
                    role="tab"
                    aria-selected={!isSignup}
                    className={`relative z-10 flex min-h-[42px] items-center justify-center rounded-full px-3 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                      !isSignup
                        ? "text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {t.auth.tabSignIn}
                  </Link>

                  <Link
                    href="/signup"
                    role="tab"
                    aria-selected={isSignup}
                    className={`relative z-10 flex min-h-[42px] items-center justify-center rounded-full px-3 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                      isSignup
                        ? "text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {t.auth.tabCreateAccount}
                  </Link>
                </div>

                <div
                  key={isSignup ? "signup-panel" : "login-panel"}
                  className="animate-slide-fade-in"
                >
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

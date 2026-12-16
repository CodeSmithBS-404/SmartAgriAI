"use client";

import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Sprout } from "lucide-react";
import { useApp } from "@/context/AppContext";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface AgriRippleLoaderProps {
  /**
   * "fullscreen": portaled full-viewport overlay (180px stage, mathematically dead-center)
   * "section": main-area tab/page section loader centered in remaining viewport height
   * "contained": scoped overlay inside a non-scrolling frame (124px stage, e.g. in-chat translation)
   * "inline": compact centered fallback inside panels (144px stage)
   */
  variant?: "fullscreen" | "section" | "contained" | "inline";
  caption?: string;
  exiting?: boolean;
}

export function AgriRippleLoader({
  variant = "fullscreen",
  caption,
  exiting = false,
}: AgriRippleLoaderProps) {
  const isClient = useIsClient();
  const { t } = useApp();
  const statusText = caption ?? t.common.loadingWorkspace;

  const stageSizeClass =
    variant === "contained"
      ? "h-[124px] w-[124px]"
      : variant === "inline" || variant === "section"
        ? "h-[144px] w-[144px]"
        : "h-[180px] w-[180px]";

  const crestSizeClass = variant === "contained" ? "h-9 w-9" : "h-12 w-12";
  const iconSizeClass =
    variant === "contained" ? "h-4 w-4" : "h-5.5 w-5.5";

  const core = (
    <div className="flex flex-col items-center justify-center gap-4 text-center select-none">
      {/* 4 Lightweight GPU-Composited Layers (explicit root CSS keyframes outside @layer) */}
      <div
        className={`relative flex items-center justify-center ${stageSizeClass}`}
        aria-hidden="true"
      >
        {/* Layer 1: Primary Expanding Water Ripple */}
        <span className="agri-ripple-ring pointer-events-none absolute inset-[8%] rounded-full border-2 border-[#15803D]/45 dark:border-[#22C55E]/45" />

        {/* Layer 2: Staggered Secondary Water Ripple (+1.05s) */}
        <span className="agri-ripple-ring-delayed pointer-events-none absolute inset-[8%] rounded-full border-2 border-[#D97706]/35 dark:border-[#F59E0B]/40" />

        {/* Layer 3: Silky 60fps Orbital Arc Ring */}
        <svg
          viewBox="0 0 100 100"
          className="agri-orbital-arc pointer-events-none absolute inset-[14%] h-[72%] w-[72%]"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            className="text-[#15803D]/15 dark:text-[#22C55E]/15"
          />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="76 204"
            className="text-[#15803D] dark:text-[#22C55E]"
          />
        </svg>

        {/* Layer 4: Breathing Center SmartAgri Crest */}
        <div
          className={`agri-crest-pulse relative flex ${crestSizeClass} items-center justify-center rounded-full bg-gradient-to-br from-[#15803D] to-[#166534] text-white ring-4 ring-[#15803D]/20 dark:from-[#22C55E] dark:to-[#16A34A] dark:text-[#080D0A] dark:ring-[#F59E0B]/25`}
        >
          <Sprout className={iconSizeClass} />
        </div>
      </div>

      {/* Crisp Centered Caption */}
      <div className="space-y-0.5">
        {variant !== "contained" && (
          <p className="text-sm font-extrabold tracking-tight text-[#142119] dark:text-[#F2F7F4]">
            {t.appName}
          </p>
        )}
        <p
          className={`${
            variant === "contained"
              ? "text-xs font-bold"
              : "text-xs font-semibold"
          } text-[#4A5D52] dark:text-[#A3B8AC]`}
        >
          {statusText}
        </p>
      </div>
    </div>
  );

  if (variant === "contained") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy={!exiting}
        aria-label={statusText}
        className={`animate-agri-fade-in absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-[#F5F6F1]/92 px-4 backdrop-blur-md transition-[opacity,transform] duration-[220ms] ease-[var(--ease-buttery)] dark:bg-[#101813]/92 ${
          exiting
            ? "pointer-events-none scale-[1.01] opacity-0"
            : "scale-100 opacity-100"
        }`}
      >
        {core}
      </div>
    );
  }

  if (variant === "section") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={statusText}
        className="flex min-h-[calc(100dvh-160px)] w-full flex-col items-center justify-center p-4 md:min-h-[calc(100dvh-110px)]"
      >
        {core}
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={statusText}
        className="flex min-h-[260px] w-full flex-col items-center justify-center px-4 py-10"
      >
        {core}
      </div>
    );
  }

  const fullscreenOverlay = (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!exiting}
      aria-label={statusText}
      className={`fixed inset-0 z-[9999] flex h-[100dvh] w-[100dvw] items-center justify-center overflow-hidden bg-[#F5F6F1] p-4 transition-[opacity,transform] duration-[280ms] ease-[var(--ease-buttery)] dark:bg-[#080D0A] ${
        exiting
          ? "pointer-events-none scale-[1.015] opacity-0"
          : "scale-100 opacity-100"
      }`}
    >
      {core}
    </div>
  );

  if (isClient && typeof document !== "undefined") {
    return createPortal(fullscreenOverlay, document.body);
  }

  return fullscreenOverlay;
}

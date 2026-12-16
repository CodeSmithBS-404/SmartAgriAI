"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useApp } from "@/context/AppContext";

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

export function BackButton({
  fallbackHref = "/dashboard",
  label,
  className = "",
}: BackButtonProps) {
  const router = useRouter();
  const { t, goBackTab, setActiveTab } = useApp();
  const resolvedLabel = label ?? t.common.backToDashboard;

  const handleBack = () => {
    if (goBackTab()) {
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.history.length > 1 &&
      document.referrer &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back();
      return;
    }

    if (fallbackHref === "/dashboard" || fallbackHref === "/") {
      setActiveTab("dashboard");
      router.replace("/dashboard");
      return;
    }

    router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-900/10 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] shadow-xs transition-[transform,opacity,background-color,border-color,color] duration-200 ease-[var(--ease-buttery)] hover:-translate-x-0.5 hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300 dark:hover:bg-[#1B2A24] ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5 text-[#10B981]" />
      <span>{resolvedLabel}</span>
    </button>
  );
}

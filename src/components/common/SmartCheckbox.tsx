"use client";

import React from "react";
import { Check } from "lucide-react";

interface SmartCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  className?: string;
}

export function SmartCheckbox({
  id,
  checked,
  onChange,
  ariaLabel,
  className = "",
}: SmartCheckboxProps) {
  return (
    <span className={`relative inline-flex shrink-0 items-center ${className}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={ariaLabel}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`flex h-4 w-4 items-center justify-center rounded-md border-[1.5px] transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500/40 ${
          checked
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 bg-white hover:border-emerald-500 dark:border-white/25 dark:bg-[#14222E] dark:hover:border-emerald-400"
        }`}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
    </span>
  );
}

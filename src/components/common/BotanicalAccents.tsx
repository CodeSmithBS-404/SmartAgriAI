import React from "react";

interface FlourishProps {
  className?: string;
  sway?: boolean;
}

/**
 * Lightweight inline wheat stalk flourish using currentColor & pointer-events-none.
 */
export function WheatStalkFlourish({
  className = "",
  sway = false,
}: FlourishProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 140"
      fill="none"
      className={`pointer-events-none select-none ${
        sway ? "animate-botanical-sway" : ""
      } ${className}`}
    >
      <path
        d="M60 134C60 100 61 62 63 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Left & right wheat grains along the stalk */}
      <path
        d="M62 28C51 22 47 12 52 6C59 10 62 19 62 28Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M63 26C73 19 77 9 72 4C65 9 63 17 63 26Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M61 46C48 40 43 29 48 22C57 27 61 36 61 46Z"
        fill="currentColor"
        opacity="0.8"
      />
      <path
        d="M62 44C74 37 79 26 74 20C66 25 62 34 62 44Z"
        fill="currentColor"
        opacity="0.8"
      />
      <path
        d="M61 65C47 59 42 47 47 40C56 46 60 55 61 65Z"
        fill="currentColor"
        opacity="0.72"
      />
      <path
        d="M61 63C74 56 79 45 74 38C66 44 62 53 61 63Z"
        fill="currentColor"
        opacity="0.72"
      />
      <path
        d="M60 84C47 78 43 67 48 60C56 66 59 75 60 84Z"
        fill="currentColor"
        opacity="0.65"
      />
      <path
        d="M61 82C73 75 78 65 73 58C65 64 62 73 61 82Z"
        fill="currentColor"
        opacity="0.65"
      />
      {/* Delicate base leaves */}
      <path
        d="M60 112C45 104 33 105 24 114C37 118 50 116 60 112Z"
        fill="currentColor"
        opacity="0.5"
      />
      <path
        d="M60 104C75 96 88 97 96 106C84 110 70 108 60 104Z"
        fill="currentColor"
        opacity="0.5"
      />
    </svg>
  );
}

/**
 * Sprouting twin-leaf corner flourish using currentColor & pointer-events-none.
 */
export function LeafSproutFlourish({
  className = "",
  sway = false,
}: FlourishProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 110"
      fill="none"
      className={`pointer-events-none select-none ${
        sway ? "animate-botanical-sway" : ""
      } ${className}`}
    >
      <path
        d="M84 98C81 74 71 53 50 36"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M52 38C30 37 16 25 14 9C33 10 47 21 52 38Z"
        fill="currentColor"
        opacity="0.8"
      />
      <path
        d="M50 37C35 28 26 20 19 13"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M66 56C68 35 81 22 97 19C96 38 83 51 66 56Z"
        fill="currentColor"
        opacity="0.7"
      />
      <path
        d="M72 72C53 75 39 68 32 56C47 54 62 60 72 72Z"
        fill="currentColor"
        opacity="0.5"
      />
    </svg>
  );
}

/**
 * Delicate horizontal botanical section divider with centered wheat/leaf emblem.
 */
export function BotanicalDivider({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-center gap-3 py-1 ${className}`}
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-900/15 to-emerald-900/15 dark:via-emerald-400/20 dark:to-emerald-400/20" />
      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-900/10 bg-[#FAFBF7] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800/60 dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300/60">
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
          <path
            d="M12 21V9M12 13C8 13 5 10 5 6C9 6 12 9 12 13ZM12 11C12 7 15 4 19 4C19 8 16 11 12 11Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {label && <span>{label}</span>}
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-emerald-900/15 to-emerald-900/15 dark:via-emerald-400/20 dark:to-emerald-400/20" />
    </div>
  );
}

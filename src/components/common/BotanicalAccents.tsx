import React from "react";
import {
  buildPaddyStalkGeometry,
  grainTeardropPath,
} from "@/lib/paddyGeometry";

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
      {/* Slender base leaves */}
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

const HERO_PADDY_STALKS = [
  buildPaddyStalkGeometry({
    id: "hero-left",
    grainScale: 0.78,
    stem: [
      { x: 64, y: 168 },
      { x: 66, y: 126 },
      { x: 70, y: 92 },
      { x: 80, y: 58 },
    ],
    rachis: [
      { x: 80, y: 58 },
      { x: 94, y: 44 },
      { x: 112, y: 48 },
      { x: 122, y: 66 },
    ],
    secondaryTs: [0.28],
    leafOffsets: [
      { t: 0.36, dx: -36, dy: -22, ctrlDx: -20, ctrlDy: -22 },
      { t: 0.56, dx: 34, dy: -18, ctrlDx: 18, ctrlDy: -20 },
    ],
  }),
  buildPaddyStalkGeometry({
    id: "hero-center",
    grainScale: 0.88,
    stem: [
      { x: 126, y: 168 },
      { x: 128, y: 118 },
      { x: 134, y: 76 },
      { x: 146, y: 34 },
    ],
    rachis: [
      { x: 146, y: 34 },
      { x: 164, y: 20 },
      { x: 186, y: 28 },
      { x: 196, y: 52 },
    ],
    secondaryTs: [0.26, 0.52],
    leafOffsets: [
      { t: 0.34, dx: -44, dy: -26, ctrlDx: -24, ctrlDy: -26 },
      { t: 0.55, dx: 42, dy: -20, ctrlDx: 22, ctrlDy: -22 },
    ],
  }),
  buildPaddyStalkGeometry({
    id: "hero-right",
    grainScale: 0.72,
    stem: [
      { x: 188, y: 168 },
      { x: 192, y: 132 },
      { x: 198, y: 102 },
      { x: 208, y: 74 },
    ],
    rachis: [
      { x: 208, y: 74 },
      { x: 220, y: 64 },
      { x: 234, y: 70 },
      { x: 242, y: 86 },
    ],
    secondaryTs: [0.3],
    leafOffsets: [{ t: 0.44, dx: 30, dy: -16, ctrlDx: 16, ctrlDy: -18 }],
  }),
];

/**
 * Layered cluster of softly swaying botanical paddy stalks & drooping panicles
 * for the dashboard hero banner & login showcase (transform-only GPU animation).
 */
export function HeroPaddyCluster({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 250 160"
      overflow="visible"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {HERO_PADDY_STALKS.map((stalk, idx) => (
        <g
          key={stalk.id}
          className={
            idx === 0
              ? "animate-botanical-sway-b"
              : idx === 1
                ? "animate-botanical-sway-a"
                : "animate-botanical-sway-c"
          }
        >
          <path
            d={stalk.stemD}
            stroke="currentColor"
            strokeWidth={idx === 1 ? "2.3" : "1.9"}
            strokeLinecap="round"
          />
          {stalk.leafDs.map((ld, li) => (
            <path
              key={li}
              d={ld}
              fill="currentColor"
              opacity={0.52 + li * 0.08}
            />
          ))}
          <path
            d={stalk.rachisD}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.88"
          />
          {stalk.branchDs.map((bd, bi) => (
            <path
              key={bi}
              d={bd}
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
              opacity="0.78"
            />
          ))}
          {stalk.grains.map((g, gi) => (
            <path
              key={gi}
              d={grainTeardropPath(g.rx, g.ry)}
              transform={`translate(${g.x} ${g.y}) rotate(${g.angleDeg})`}
              fill="currentColor"
              opacity={
                g.depth === "highlight"
                  ? 0.94
                  : g.depth === "mid"
                    ? 0.82
                    : 0.68
              }
            />
          ))}
        </g>
      ))}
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
      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-900/10 bg-[#ECEFE7] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800/60 dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300/60">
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

export function SoilLayersWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M58 64V34M58 46C46 42 40 31 44 22C54 25 58 35 58 46ZM58 40C70 35 76 25 72 16C62 20 58 30 58 40Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 74C38 66 80 68 106 76"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M12 88C40 80 82 82 110 90"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M18 102C44 95 78 96 104 104"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export function WeatherSkyWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle cx="44" cy="44" r="16" stroke="currentColor" strokeWidth="2.4" />
      <path
        d="M44 18V23M44 65V70M18 44H23M65 44H70M25 25L29 29M59 59L63 63M63 25L59 29"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M44 74H88C96 74 102 68 102 60C102 52 96 46 88 46C86 36 77 30 67 30C55 30 46 39 45 50C38 51 33 57 33 63C33 69 38 74 44 74Z"
        fill="currentColor"
        opacity="0.18"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M52 84L48 96M68 84L64 96M84 84L80 96"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MarketSparklineWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M14 92L38 68L58 76L84 40L106 24"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M92 24H106V38"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 92L38 68L58 76L84 40L106 24V104H14V92Z"
        fill="currentColor"
        opacity="0.14"
      />
    </svg>
  );
}

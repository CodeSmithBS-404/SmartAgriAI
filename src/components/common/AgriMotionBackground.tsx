"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import { useApp } from "@/context/AppContext";
import { getLunarPhaseInfo, type LunarPhaseInfo } from "@/lib/lunarPhase";
import {
  buildPaddyStalkGeometry,
  grainTeardropPath,
  type PaddyStalkGeometry,
} from "@/lib/paddyGeometry";

interface AgriMotionBackgroundProps {
  /** Set true on standalone pages without the desktop sidebar (e.g. login/signup) */
  fullViewport?: boolean;
}

interface WheatSpec {
  id: string;
  baseX: number;
  baseY: number;
  tipX: number;
  tipY: number;
  ctrlX: number;
  ctrlY: number;
  headEndX: number;
  headEndY: number;
  spikeCount: number;
  scale?: number;
  depthOpacity?: number;
}

interface PulseSpec {
  id: string;
  baseX: number;
  baseY: number;
  ctrlX: number;
  ctrlY: number;
  topX: number;
  topY: number;
  scale?: number;
  depthOpacity?: number;
}

const BREEZE_RIBBONS = [
  {
    id: "br1",
    top: "24%",
    duration: "14s",
    delay: "-2s",
    widthClass: "w-[250px] sm:w-[330px]",
    strokeWidth: 1.35,
    darkColor: "#8CD8C4",
    lightColor: "#8EB89E",
    darkOpacity: 0.14,
    lightOpacity: 0.16,
    pathD: "M 6 22 Q 72 8, 144 20 T 274 16",
    accentD: "M 48 28 Q 112 18, 186 27",
  },
  {
    id: "br2",
    top: "49%",
    duration: "18s",
    delay: "-8s",
    widthClass: "w-[270px] sm:w-[360px]",
    strokeWidth: 1.45,
    darkColor: "#A8E6D8",
    lightColor: "#FFFFFF",
    darkOpacity: 0.12,
    lightOpacity: 0.18,
    pathD: "M 4 18 Q 84 30, 168 16 T 294 20",
    accentD: "M 32 10 Q 108 20, 198 11",
  },
  {
    id: "br3",
    top: "72%",
    duration: "21s",
    delay: "-13s",
    widthClass: "w-[240px] sm:w-[340px]",
    strokeWidth: 1.3,
    darkColor: "#8CD8C4",
    lightColor: "#8EB89E",
    darkOpacity: 0.15,
    lightOpacity: 0.16,
    pathD: "M 8 24 Q 76 12, 152 24 T 276 18",
    accentD: "M 58 14 Q 126 6, 206 16",
  },
] as const;

const WIND_MOTES = [
  {
    id: "wm1",
    top: "28%",
    duration: "15s",
    delay: "-2s",
    sizeClass: "h-[2px] w-[2px]",
    tone: "gold",
  },
  {
    id: "wm2",
    top: "44%",
    duration: "19s",
    delay: "-8s",
    sizeClass: "h-[2.5px] w-[2.5px]",
    tone: "mint",
  },
  {
    id: "wm3",
    top: "61%",
    duration: "17s",
    delay: "-12s",
    sizeClass: "h-[2px] w-[2px]",
    tone: "gold",
  },
  {
    id: "wm4",
    top: "77%",
    duration: "21s",
    delay: "-5s",
    sizeClass: "h-[2.5px] w-[2.5px]",
    tone: "mint",
  },
] as const;

// Taller full-width meadow grass blades (roots buried +10px below viewBox bottom inside static ground)
const GRASS_BACK_BLADES = Array.from({ length: 72 }, (_, i) => {
  const x = i * 20;
  const h = 34 + ((i * 11) % 27);
  const lean = 8 + ((i * 5) % 9);
  return `M${x} 74 Q ${x + lean * 0.38} ${74 - h * 0.56}, ${x + lean} ${
    74 - h
  } Q ${x + lean * 0.72 + 5} ${74 - h * 0.5}, ${x + 9.5} 74 Z`;
}).join(" ");

const GRASS_FRONT_BLADES = Array.from({ length: 88 }, (_, i) => {
  const x = i * 16.5;
  const h = 22 + ((i * 7) % 21);
  const lean = 6 + ((i * 4) % 7);
  return `M${x} 56 Q ${x + lean * 0.36} ${56 - h * 0.56}, ${x + lean} ${
    56 - h
  } Q ${x + lean * 0.74 + 4.2} ${56 - h * 0.5}, ${x + 8} 56 Z`;
}).join(" ");

// Capped to 5 static-position stars animating opacity only
const CELESTIAL_STARS = [
  { id: "st1", top: "9%", right: "17%", size: "h-1.5 w-1.5", delay: "0s" },
  { id: "st2", top: "16%", right: "27%", size: "h-1 w-1", delay: "1.1s" },
  { id: "st3", top: "6%", right: "8%", size: "h-1 w-1", delay: "2.3s" },
  { id: "st4", top: "24%", right: "14%", size: "h-1.5 w-1.5", delay: "0.7s" },
  { id: "st5", top: "13%", right: "36%", size: "h-1 w-1", delay: "1.9s" },
] as const;

const INITIAL_LUNAR_INFO: LunarPhaseInfo = getLunarPhaseInfo(
  new Date("2026-12-15T12:00:00Z")
);

const emptySubscribe = () => () => {};

// Desktop Tall Paddy Layer (210px-265px inside h-[265px], roots at y = 275)
const DESKTOP_LEFT_PADDY: Array<{
  geom: PaddyStalkGeometry;
  opacity: number;
}> = [
  {
    opacity: 0.94,
    geom: buildPaddyStalkGeometry({
      id: "dlp-1",
      stem: [
        { x: 74, y: 275 },
        { x: 78, y: 205 },
        { x: 92, y: 138 },
        { x: 118, y: 74 },
      ],
      rachis: [
        { x: 118, y: 74 },
        { x: 140, y: 28 },
        { x: 174, y: 26 },
        { x: 202, y: 66 },
      ],
      secondaryTs: [0.28, 0.55, 0.78],
      grainScale: 0.96,
      tone: "primary",
      leafOffsets: [
        { t: 0.36, dx: 46, dy: -56, ctrlDx: 28, ctrlDy: -34 },
        { t: 0.64, dx: -40, dy: -50, ctrlDx: -24, ctrlDy: -30 },
      ],
    }),
  },
  {
    opacity: 0.72,
    geom: buildPaddyStalkGeometry({
      id: "dlp-2",
      stem: [
        { x: 186, y: 275 },
        { x: 192, y: 215 },
        { x: 206, y: 158 },
        { x: 228, y: 98 },
      ],
      rachis: [
        { x: 228, y: 98 },
        { x: 248, y: 58 },
        { x: 278, y: 58 },
        { x: 302, y: 90 },
      ],
      secondaryTs: [0.34, 0.68],
      grainScale: 0.88,
      tone: "secondary",
      leafOffsets: [
        { t: 0.4, dx: 40, dy: -50, ctrlDx: 24, ctrlDy: -30 },
        { t: 0.7, dx: -34, dy: -44, ctrlDx: -20, ctrlDy: -26 },
      ],
    }),
  },
];

const DESKTOP_RIGHT_PADDY: Array<{
  geom: PaddyStalkGeometry;
  opacity: number;
}> = [
  {
    opacity: 0.72,
    geom: buildPaddyStalkGeometry({
      id: "drp-1",
      stem: [
        { x: 96, y: 275 },
        { x: 102, y: 214 },
        { x: 116, y: 154 },
        { x: 140, y: 92 },
      ],
      rachis: [
        { x: 140, y: 92 },
        { x: 162, y: 50 },
        { x: 192, y: 50 },
        { x: 216, y: 84 },
      ],
      secondaryTs: [0.32, 0.66],
      grainScale: 0.9,
      tone: "secondary",
      leafOffsets: [
        { t: 0.38, dx: 42, dy: -52, ctrlDx: 26, ctrlDy: -32 },
        { t: 0.68, dx: -36, dy: -46, ctrlDx: -22, ctrlDy: -28 },
      ],
    }),
  },
  {
    opacity: 0.94,
    geom: buildPaddyStalkGeometry({
      id: "drp-2",
      stem: [
        { x: 204, y: 275 },
        { x: 210, y: 202 },
        { x: 226, y: 134 },
        { x: 252, y: 66 },
      ],
      rachis: [
        { x: 252, y: 66 },
        { x: 274, y: 22 },
        { x: 306, y: 22 },
        { x: 332, y: 60 },
      ],
      secondaryTs: [0.28, 0.56, 0.78],
      grainScale: 0.96,
      tone: "primary",
      leafOffsets: [
        { t: 0.34, dx: -44, dy: -54, ctrlDx: -26, ctrlDy: -32 },
        { t: 0.62, dx: 40, dy: -48, ctrlDx: 24, ctrlDy: -28 },
      ],
    }),
  },
];

// Desktop Braided Golden Wheat Layer (140px-205px, interlaced back + front around paddy)
const DESKTOP_LEFT_WHEAT_BACK: WheatSpec[] = [
  {
    id: "dlw-back-1",
    baseX: 134,
    baseY: 215,
    ctrlX: 142,
    ctrlY: 144,
    tipX: 160,
    tipY: 80,
    headEndX: 174,
    headEndY: 22,
    spikeCount: 10,
    scale: 1.02,
    depthOpacity: 0.72,
  },
];

const DESKTOP_LEFT_WHEAT_FRONT: WheatSpec[] = [
  {
    id: "dlw-front-1",
    baseX: 48,
    baseY: 215,
    ctrlX: 54,
    ctrlY: 156,
    tipX: 68,
    tipY: 100,
    headEndX: 80,
    headEndY: 48,
    spikeCount: 9,
    scale: 0.92,
    depthOpacity: 0.86,
  },
  {
    id: "dlw-front-2",
    baseX: 282,
    baseY: 215,
    ctrlX: 290,
    ctrlY: 148,
    tipX: 306,
    tipY: 88,
    headEndX: 318,
    headEndY: 34,
    spikeCount: 10,
    scale: 0.96,
    depthOpacity: 0.86,
  },
];

const DESKTOP_RIGHT_WHEAT_BACK: WheatSpec[] = [
  {
    id: "drw-back-1",
    baseX: 44,
    baseY: 215,
    ctrlX: 50,
    ctrlY: 154,
    tipX: 66,
    tipY: 96,
    headEndX: 78,
    headEndY: 44,
    spikeCount: 9,
    scale: 0.92,
    depthOpacity: 0.72,
  },
];

const DESKTOP_RIGHT_WHEAT_FRONT: WheatSpec[] = [
  {
    id: "drw-front-1",
    baseX: 152,
    baseY: 215,
    ctrlX: 160,
    ctrlY: 152,
    tipX: 174,
    tipY: 96,
    headEndX: 186,
    headEndY: 44,
    spikeCount: 9,
    scale: 0.9,
    depthOpacity: 0.84,
  },
  {
    id: "drw-front-2",
    baseX: 264,
    baseY: 215,
    ctrlX: 272,
    ctrlY: 140,
    tipX: 288,
    tipY: 76,
    headEndX: 302,
    headEndY: 18,
    spikeCount: 11,
    scale: 1.04,
    depthOpacity: 0.86,
  },
];

// Subtle distant low meadow wheat tufts emerging behind back grass & rolling hay bale (z-[1])
const MEADOW_HORIZON_WHEAT: Array<{
  posClass: string;
  spec: WheatSpec;
}> = [
  {
    posClass: "left-[24%]",
    spec: {
      id: "mhw-1",
      baseX: 28,
      baseY: 120,
      ctrlX: 32,
      ctrlY: 84,
      tipX: 40,
      tipY: 50,
      headEndX: 48,
      headEndY: 16,
      spikeCount: 9,
      scale: 0.72,
      depthOpacity: 0.52,
    },
  },
  {
    posClass: "left-[29%]",
    spec: {
      id: "mhw-2",
      baseX: 34,
      baseY: 120,
      ctrlX: 38,
      ctrlY: 88,
      tipX: 45,
      tipY: 58,
      headEndX: 52,
      headEndY: 28,
      spikeCount: 8,
      scale: 0.64,
      depthOpacity: 0.46,
    },
  },
  {
    posClass: "right-[26%]",
    spec: {
      id: "mhw-3",
      baseX: 30,
      baseY: 120,
      ctrlX: 34,
      ctrlY: 82,
      tipX: 42,
      tipY: 48,
      headEndX: 50,
      headEndY: 15,
      spikeCount: 9,
      scale: 0.7,
      depthOpacity: 0.5,
    },
  },
];

// Desktop Short Pulse/Legume Foreground Layer (95px-135px inside h-[135px], roots at y = 145)
const DESKTOP_LEFT_PULSE: PulseSpec[] = [
  {
    id: "dlpu-1",
    baseX: 26,
    baseY: 145,
    ctrlX: 30,
    ctrlY: 100,
    topX: 42,
    topY: 42,
    scale: 0.95,
    depthOpacity: 0.94,
  },
  {
    id: "dlpu-2",
    baseX: 236,
    baseY: 145,
    ctrlX: 242,
    ctrlY: 94,
    topX: 258,
    topY: 28,
    scale: 1.04,
    depthOpacity: 0.94,
  },
];

const DESKTOP_RIGHT_PULSE: PulseSpec[] = [
  {
    id: "drpu-1",
    baseX: 148,
    baseY: 145,
    ctrlX: 154,
    ctrlY: 98,
    topX: 168,
    topY: 36,
    scale: 1.02,
    depthOpacity: 0.94,
  },
  {
    id: "drpu-2",
    baseX: 308,
    baseY: 145,
    ctrlX: 312,
    ctrlY: 104,
    topX: 324,
    topY: 48,
    scale: 0.92,
    depthOpacity: 0.94,
  },
];

// Mobile 3-Tier Mixed Clusters (2-3 mixed-height stalks per side, roots at viewBoxHeight + 10)
const MOBILE_LEFT_PADDY: PaddyStalkGeometry[] = [
  buildPaddyStalkGeometry({
    id: "mlp-1",
    stem: [
      { x: 52, y: 155 },
      { x: 56, y: 118 },
      { x: 66, y: 84 },
      { x: 80, y: 48 },
    ],
    rachis: [
      { x: 80, y: 48 },
      { x: 96, y: 24 },
      { x: 116, y: 26 },
      { x: 130, y: 48 },
    ],
    secondaryTs: [0.34, 0.68],
    grainScale: 0.56,
    tone: "primary",
    leafOffsets: [
      { t: 0.42, dx: 28, dy: -34, ctrlDx: 16, ctrlDy: -20 },
      { t: 0.68, dx: -24, dy: -30, ctrlDx: -14, ctrlDy: -18 },
    ],
  }),
];

const MOBILE_RIGHT_PADDY: PaddyStalkGeometry[] = [
  buildPaddyStalkGeometry({
    id: "mrp-1",
    stem: [
      { x: 80, y: 155 },
      { x: 84, y: 116 },
      { x: 94, y: 80 },
      { x: 108, y: 44 },
    ],
    rachis: [
      { x: 108, y: 44 },
      { x: 120, y: 22 },
      { x: 136, y: 26 },
      { x: 142, y: 48 },
    ],
    secondaryTs: [0.36, 0.7],
    grainScale: 0.56,
    tone: "primary",
    leafOffsets: [
      { t: 0.4, dx: -26, dy: -32, ctrlDx: -15, ctrlDy: -18 },
      { t: 0.66, dx: 24, dy: -28, ctrlDx: 14, ctrlDy: -16 },
    ],
  }),
];

const MOBILE_LEFT_WHEAT: WheatSpec[] = [
  {
    id: "mlw-1",
    baseX: 96,
    baseY: 120,
    ctrlX: 102,
    ctrlY: 82,
    tipX: 112,
    tipY: 46,
    headEndX: 121,
    headEndY: 14,
    spikeCount: 9,
    scale: 0.66,
    depthOpacity: 0.84,
  },
];

const MOBILE_RIGHT_WHEAT: WheatSpec[] = [
  {
    id: "mrw-1",
    baseX: 38,
    baseY: 120,
    ctrlX: 43,
    ctrlY: 82,
    tipX: 52,
    tipY: 46,
    headEndX: 61,
    headEndY: 15,
    spikeCount: 9,
    scale: 0.66,
    depthOpacity: 0.84,
  },
];

const MOBILE_LEFT_PULSE: PulseSpec[] = [
  {
    id: "mlpu-1",
    baseX: 22,
    baseY: 90,
    ctrlX: 25,
    ctrlY: 60,
    topX: 34,
    topY: 22,
    scale: 0.68,
    depthOpacity: 0.94,
  },
];

const MOBILE_RIGHT_PULSE: PulseSpec[] = [
  {
    id: "mrpu-1",
    baseX: 112,
    baseY: 90,
    ctrlX: 115,
    ctrlY: 60,
    topX: 122,
    topY: 24,
    scale: 0.68,
    depthOpacity: 0.94,
  },
];

function PaddyStalkSvg({
  stalk,
  isDark,
  stemWidth = 2.1,
  groupOpacity = 0.94,
}: {
  stalk: PaddyStalkGeometry;
  isDark: boolean;
  stemWidth?: number;
  groupOpacity?: number;
}) {
  const stemColor = isDark
    ? stalk.tone === "primary"
      ? "#2F5446"
      : "#244237"
    : stalk.tone === "primary"
      ? "#8EB89E"
      : "#A6CBB4";

  const rachisColor = isDark ? "#827254" : "#BBA778";

  const getGrainFill = (depth: "highlight" | "mid" | "shadow") => {
    if (isDark) {
      if (depth === "highlight") return "#9C8B69";
      if (depth === "shadow") return "#63563E";
      return "#827254";
    }
    if (depth === "highlight") return "#E3D5AE";
    if (depth === "shadow") return "#BBA778";
    return "#D6C496";
  };

  return (
    <g opacity={groupOpacity}>
      <path
        d={stalk.stemD}
        stroke={stemColor}
        strokeWidth={stemWidth}
        strokeLinecap="round"
      />
      {stalk.leafDs.map((leafD, i) => (
        <path
          key={i}
          d={leafD}
          fill={stemColor}
          opacity={stalk.tone === "primary" ? 0.85 : 0.78}
        />
      ))}
      <path
        d={stalk.rachisD}
        stroke={rachisColor}
        strokeWidth={Math.max(1.2, stemWidth * 0.72)}
        strokeLinecap="round"
      />
      {stalk.branchDs.map((branchD, i) => (
        <path
          key={i}
          d={branchD}
          stroke={rachisColor}
          strokeWidth={Math.max(1, stemWidth * 0.54)}
          strokeLinecap="round"
          opacity="0.92"
        />
      ))}
      {stalk.grains.map((g, i) => (
        <path
          key={i}
          d={grainTeardropPath(g.rx, g.ry)}
          transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.angleDeg.toFixed(1)})`}
          fill={getGrainFill(g.depth)}
          opacity={g.depth === "shadow" ? 0.88 : 0.96}
        />
      ))}
    </g>
  );
}

function evalQuad(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
) {
  const u = 1 - t;
  return {
    x: u * u * x0 + 2 * u * t * cx + t * t * x1,
    y: u * u * y0 + 2 * u * t * cy + t * t * y1,
  };
}

function WheatStalkSvg({
  spec,
  isDark,
}: {
  spec: WheatSpec;
  isDark: boolean;
}) {
  const s = spec.scale ?? 1;
  const stemMain = isDark ? "#2F5446" : "#8EB89E";
  const stemDark = isDark ? "#244237" : "#A6CBB4";
  const headMain = isDark ? "#827254" : "#D6C496";
  const headLight = isDark ? "#9C8B69" : "#E3D5AE";
  const seamColor = isDark ? "#63563E" : "#BBA778";
  const awnColor = isDark ? "#827254" : "#BBA778";

  // Exact culm nodes for 2 flush clasping blade leaves
  const leafNodeA = evalQuad(
    spec.baseX,
    spec.baseY,
    spec.ctrlX,
    spec.ctrlY,
    spec.tipX,
    spec.tipY,
    0.38
  );
  const leafNodeB = evalQuad(
    spec.baseX,
    spec.baseY,
    spec.ctrlX,
    spec.ctrlY,
    spec.tipX,
    spec.tipY,
    0.68
  );

  // Braided stacked wheat kernels (8-12 alternating interlocking grains tapering to apex)
  const spikes = Array.from({ length: spec.spikeCount }, (_, i) => {
    const t = i / Math.max(1, spec.spikeCount - 0.5);
    const taper = 1 - t * 0.46;
    const x = spec.tipX + (spec.headEndX - spec.tipX) * t;
    const y = spec.tipY + (spec.headEndY - spec.tipY) * t;
    const side = i % 2 === 0 ? -1 : 1;
    const w = 7.4 * s * taper;
    const h = 12.6 * s * taper;
    const awnLen = (11 + (i % 3) * 2.5) * s * taper;
    return { x, y, side, w, h, awnLen, highlight: i % 2 === 1 };
  });

  return (
    <g opacity={spec.depthOpacity ?? 0.86}>
      {/* Sturdy gently arching wheat culm rooted inside solid ground band */}
      <path
        d={`M ${spec.baseX} ${spec.baseY} Q ${spec.ctrlX} ${spec.ctrlY}, ${spec.tipX} ${spec.tipY}`}
        stroke={stemMain}
        strokeWidth={Math.max(1.5, 2.05 * s)}
        strokeLinecap="round"
      />

      {/* Two slender clasping blade leaves emerging flush from culm nodes */}
      <path
        d={`M ${leafNodeA.x.toFixed(1)} ${leafNodeA.y.toFixed(1)} Q ${(
          leafNodeA.x +
          20 * s
        ).toFixed(1)} ${(leafNodeA.y - 16 * s).toFixed(1)}, ${(
          leafNodeA.x +
          34 * s
        ).toFixed(1)} ${(leafNodeA.y - 38 * s).toFixed(1)} Q ${(
          leafNodeA.x +
          14 * s
        ).toFixed(1)} ${(leafNodeA.y - 18 * s).toFixed(1)}, ${(
          leafNodeA.x -
          0.8 * s
        ).toFixed(1)} ${(leafNodeA.y - 7 * s).toFixed(1)} Z`}
        fill={stemDark}
        opacity="0.86"
      />
      <path
        d={`M ${leafNodeB.x.toFixed(1)} ${leafNodeB.y.toFixed(1)} Q ${(
          leafNodeB.x -
          18 * s
        ).toFixed(1)} ${(leafNodeB.y - 14 * s).toFixed(1)}, ${(
          leafNodeB.x -
          27 * s
        ).toFixed(1)} ${(leafNodeB.y - 34 * s).toFixed(1)} Q ${(
          leafNodeB.x -
          11 * s
        ).toFixed(1)} ${(leafNodeB.y - 16 * s).toFixed(1)}, ${(
          leafNodeB.x +
          0.8 * s
        ).toFixed(1)} ${(leafNodeB.y - 6 * s).toFixed(1)} Z`}
        fill={stemMain}
        opacity="0.82"
      />

      {/* Central wheat spike rachis from exact culm tip to head apex */}
      <path
        d={`M ${spec.tipX} ${spec.tipY} Q ${(
          (spec.tipX + spec.headEndX) * 0.5 -
          1.5 * s
        ).toFixed(1)} ${((spec.tipY + spec.headEndY) * 0.5).toFixed(1)}, ${
          spec.headEndX
        } ${spec.headEndY}`}
        stroke={seamColor}
        strokeWidth={Math.max(1.25, 1.7 * s)}
        strokeLinecap="round"
      />

      {/* Tightly interlocking herringbone/braided golden kernels + wind-curved awns */}
      {spikes.map((sp, i) => {
        const tipKx = sp.x + sp.side * sp.w * 0.42 + 1.4 * s;
        const tipKy = sp.y - sp.h;
        return (
          <g key={i}>
            <path
              d={`M ${sp.x.toFixed(1)} ${sp.y.toFixed(1)} C ${(
                sp.x +
                sp.side * sp.w * 1.15
              ).toFixed(1)} ${(sp.y - sp.h * 0.18).toFixed(1)}, ${(
                sp.x +
                sp.side * sp.w * 1.12
              ).toFixed(1)} ${(sp.y - sp.h * 0.74).toFixed(
                1
              )}, ${tipKx.toFixed(1)} ${tipKy.toFixed(1)} C ${(
                sp.x +
                sp.side * 1.2
              ).toFixed(1)} ${(sp.y - sp.h * 0.62).toFixed(1)}, ${(
                sp.x -
                sp.side * 0.5
              ).toFixed(1)} ${(sp.y - sp.h * 0.24).toFixed(1)}, ${sp.x.toFixed(
                1
              )} ${sp.y.toFixed(1)} Z`}
              fill={sp.highlight ? headLight : headMain}
              stroke={seamColor}
              strokeWidth={Math.max(0.65, 0.85 * s)}
              strokeLinejoin="round"
            />
            {/* Delicate curved wheat awn sweeping gently with the left->right wind */}
            <path
              d={`M ${tipKx.toFixed(1)} ${tipKy.toFixed(1)} Q ${(
                tipKx +
                sp.side * 3.5 * s +
                4.2 * s
              ).toFixed(1)} ${(tipKy - sp.awnLen * 0.55).toFixed(1)}, ${(
                tipKx +
                sp.side * 4.5 * s +
                7.2 * s
              ).toFixed(1)} ${(tipKy - sp.awnLen).toFixed(1)}`}
              stroke={awnColor}
              strokeWidth={Math.max(0.6, 0.78 * s)}
              strokeLinecap="round"
              opacity="0.78"
            />
          </g>
        );
      })}

      {/* Apical crown awns at the wheat ear tip */}
      <path
        d={`M ${spec.headEndX} ${spec.headEndY} Q ${(
          spec.headEndX +
          3.5 * s
        ).toFixed(1)} ${(spec.headEndY - 8 * s).toFixed(1)}, ${(
          spec.headEndX +
          6.5 * s
        ).toFixed(1)} ${(spec.headEndY - 14 * s).toFixed(1)} M ${
          spec.headEndX
        } ${spec.headEndY} Q ${(spec.headEndX + 1.2 * s).toFixed(1)} ${(
          spec.headEndY -
          7 * s
        ).toFixed(1)}, ${(spec.headEndX + 2.5 * s).toFixed(1)} ${(
          spec.headEndY -
          13 * s
        ).toFixed(1)}`}
        stroke={awnColor}
        strokeWidth={Math.max(0.6, 0.78 * s)}
        strokeLinecap="round"
        opacity="0.78"
      />
    </g>
  );
}

function PulseSprigSvg({
  spec,
  isDark,
}: {
  spec: PulseSpec;
  isDark: boolean;
}) {
  const s = spec.scale ?? 1;
  const stemColor = isDark ? "#244237" : "#8EB89E";
  const leafColor = isDark ? "#2F5446" : "#A6CBB4";
  const podColor = isDark ? "#9C8B69" : "#D6C496";

  const midX = (spec.baseX + spec.topX) * 0.5;
  const midY = (spec.baseY + spec.topY) * 0.5;
  const upperX = spec.baseX * 0.25 + spec.topX * 0.75;
  const upperY = spec.baseY * 0.25 + spec.topY * 0.75;

  return (
    <g opacity={spec.depthOpacity ?? 0.94}>
      <path
        d={`M ${spec.baseX} ${spec.baseY} Q ${spec.ctrlX} ${spec.ctrlY}, ${spec.topX} ${spec.topY}`}
        stroke={stemColor}
        strokeWidth={Math.max(1.4, 1.8 * s)}
        strokeLinecap="round"
      />
      {/* Mid-stem branching leaf twig */}
      <path
        d={`M ${midX.toFixed(1)} ${midY.toFixed(1)} Q ${(
          midX +
          14 * s
        ).toFixed(1)} ${(midY - 8 * s).toFixed(1)}, ${(midX + 24 * s).toFixed(
          1
        )} ${(midY - 18 * s).toFixed(1)}`}
        stroke={stemColor}
        strokeWidth={Math.max(1.1, 1.35 * s)}
        strokeLinecap="round"
      />
      {/* Delicate rounded legume leaflet pairs */}
      <ellipse
        cx={midX + 16 * s}
        cy={midY - 12 * s}
        rx={6.5 * s}
        ry={4.2 * s}
        transform={`rotate(-26 ${(midX + 16 * s).toFixed(1)} ${(
          midY -
          12 * s
        ).toFixed(1)})`}
        fill={leafColor}
        opacity="0.88"
      />
      <ellipse
        cx={midX + 25 * s}
        cy={midY - 18 * s}
        rx={6 * s}
        ry={4 * s}
        transform={`rotate(-18 ${(midX + 25 * s).toFixed(1)} ${(
          midY -
          18 * s
        ).toFixed(1)})`}
        fill={leafColor}
        opacity="0.92"
      />
      <ellipse
        cx={upperX - 11 * s}
        cy={upperY - 6 * s}
        rx={6.5 * s}
        ry={4.2 * s}
        transform={`rotate(24 ${(upperX - 11 * s).toFixed(1)} ${(
          upperY -
          6 * s
        ).toFixed(1)})`}
        fill={leafColor}
        opacity="0.9"
      />
      <ellipse
        cx={spec.topX + 4 * s}
        cy={spec.topY - 4 * s}
        rx={5.5 * s}
        ry={3.8 * s}
        transform={`rotate(-32 ${(spec.topX + 4 * s).toFixed(1)} ${(
          spec.topY -
          4 * s
        ).toFixed(1)})`}
        fill={leafColor}
        opacity="0.94"
      />
      {/* Tiny hanging pulse/legume pods tucked near upper node */}
      <path
        d={`M ${(upperX + 2 * s).toFixed(1)} ${(upperY + 1 * s).toFixed(
          1
        )} C ${(upperX + 10 * s).toFixed(1)} ${(upperY + 7 * s).toFixed(
          1
        )}, ${(upperX + 13 * s).toFixed(1)} ${(upperY + 17 * s).toFixed(
          1
        )}, ${(upperX + 8 * s).toFixed(1)} ${(upperY + 23 * s).toFixed(
          1
        )} C ${(upperX + 4 * s).toFixed(1)} ${(upperY + 15 * s).toFixed(
          1
        )}, ${(upperX + 2 * s).toFixed(1)} ${(upperY + 8 * s).toFixed(1)}, ${(
          upperX +
          2 * s
        ).toFixed(1)} ${(upperY + 1 * s).toFixed(1)} Z`}
        fill={podColor}
        opacity="0.92"
      />
      <path
        d={`M ${(midX - 2 * s).toFixed(1)} ${(midY + 6 * s).toFixed(1)} C ${(
          midX -
          10 * s
        ).toFixed(1)} ${(midY + 12 * s).toFixed(1)}, ${(midX - 12 * s).toFixed(
          1
        )} ${(midY + 21 * s).toFixed(1)}, ${(midX - 7 * s).toFixed(1)} ${(
          midY +
          26 * s
        ).toFixed(1)} C ${(midX - 3 * s).toFixed(1)} ${(midY + 19 * s).toFixed(
          1
        )}, ${(midX - 2 * s).toFixed(1)} ${(midY + 12 * s).toFixed(1)}, ${(
          midX -
          2 * s
        ).toFixed(1)} ${(midY + 6 * s).toFixed(1)} Z`}
        fill={podColor}
        opacity="0.88"
      />
    </g>
  );
}

const CelestialSky = React.memo(function CelestialSky({
  isDark,
}: {
  isDark: boolean;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const lunar = useMemo(
    () => (isClient ? getLunarPhaseInfo(new Date()) : INITIAL_LUNAR_INFO),
    [isClient]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
    >
      {/* Light Mode: Zero-Cost Soft Radial-Gradient Golden Sun (650ms GPU rise/set) */}
      <div
        style={{
          transform: isDark
            ? "translate3d(0, -16px, 0) scale(0.9)"
            : "translate3d(0, 0, 0) scale(1)",
        }}
        className={`absolute right-2 top-2 flex h-44 w-44 items-center justify-center transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:right-8 sm:top-4 sm:h-64 sm:w-64 lg:right-12 lg:top-5 ${
          isDark ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div
          style={{
            background:
              "radial-gradient(circle, rgba(253,224,71,0.42) 0%, rgba(251,191,36,0.22) 38%, rgba(245,158,11,0.06) 66%, transparent 80%)",
          }}
          className="animate-celestial-breathe absolute h-44 w-44 rounded-full sm:h-64 sm:w-64"
        />
        <div
          style={{
            background:
              "radial-gradient(circle, rgba(255,251,235,0.92) 0%, rgba(253,230,138,0.72) 42%, rgba(245,158,11,0.22) 68%, transparent 100%)",
          }}
          className="absolute h-24 w-24 rounded-full sm:h-36 sm:w-36"
        />
        <svg
          viewBox="0 0 120 120"
          className="animate-sun-rays-drift absolute h-32 w-32 opacity-30 sm:h-48 sm:w-48"
        >
          <g
            stroke="#F59E0B"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.42"
          >
            <line x1="60" y1="6" x2="60" y2="18" />
            <line x1="60" y1="102" x2="60" y2="114" />
            <line x1="6" y1="60" x2="18" y2="60" />
            <line x1="102" y1="60" x2="114" y2="60" />
            <line x1="22" y1="22" x2="31" y2="31" />
            <line x1="89" y1="89" x2="98" y2="98" />
            <line x1="98" y1="22" x2="89" y2="31" />
            <line x1="31" y1="89" x2="22" y2="98" />
          </g>
        </svg>
      </div>

      {/* Dark Mode: Real Lunar-Phase Moon with Zero-Cost Radial Halo & 5 Opacity-Only Stars (650ms GPU rise/set) */}
      <div
        style={{
          transform: isDark
            ? "translate3d(0, 0, 0) scale(1)"
            : "translate3d(0, 16px, 0) scale(0.95)",
        }}
        className={`absolute inset-0 transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {CELESTIAL_STARS.map((star) => (
          <span
            key={star.id}
            style={{ top: star.top, right: star.right, animationDelay: star.delay }}
            className={`animate-star-twinkle absolute rounded-full bg-slate-100/80 ${star.size}`}
          />
        ))}

        <div className="absolute right-3 top-3 flex h-40 w-40 items-center justify-center sm:right-9 sm:top-5 sm:h-56 sm:w-56 lg:right-14 lg:top-6">
          <div
            style={{
              background:
                "radial-gradient(circle, rgba(186,230,253,0.22) 0%, rgba(148,163,184,0.10) 42%, transparent 74%)",
            }}
            className="animate-celestial-breathe absolute h-40 w-40 rounded-full sm:h-56 sm:w-56"
          />
          <svg
            viewBox="0 0 100 100"
            className="relative h-20 w-20 blur-[1.5px] sm:h-28 sm:w-28"
            role="presentation"
          >
            <defs>
              <radialGradient id="lunarLitGrad" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.90" />
                <stop offset="60%" stopColor="#E2E8F0" stopOpacity="0.74" />
                <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.58" />
              </radialGradient>
              <clipPath id="lunarLitClip">
                {lunar.litPathD ? (
                  <path d={lunar.litPathD} />
                ) : (
                  <circle cx="50" cy="50" r="0" />
                )}
              </clipPath>
            </defs>

            <circle
              cx="50"
              cy="50"
              r="36"
              fill="rgba(148, 163, 184, 0.11)"
              stroke="rgba(226, 232, 240, 0.14)"
              strokeWidth="0.8"
            />

            {lunar.litPathD && (
              <>
                <path d={lunar.litPathD} fill="url(#lunarLitGrad)" />
                <g clipPath="url(#lunarLitClip)" opacity="0.22">
                  <circle cx="42" cy="40" r="8" fill="#64748B" />
                  <circle cx="58" cy="48" r="6.5" fill="#64748B" />
                  <circle cx="48" cy="61" r="5" fill="#64748B" />
                </g>
              </>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
});

export const AgriMotionBackground = React.memo(function AgriMotionBackground({
  fullViewport = false,
}: AgriMotionBackgroundProps) {
  const { weather, theme } = useApp();
  const isDark = theme === "dark";
  const windKmh = weather?.windKmh ?? 9;

  const breezeDuration =
    windKmh < 6 ? "6.2s" : windKmh > 16 ? "3.2s" : "4.4s";

  return (
    <div
      aria-hidden="true"
      style={{ "--breeze-duration": breezeDuration } as React.CSSProperties}
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden select-none [contain:strict] [isolation:isolate] [transform:translateZ(0)] ${
        fullViewport ? "" : "md:left-[var(--sidebar-width,256px)] md:w-auto"
      }`}
    >
      {/* Cross-fading Light Sky & Balanced Lifted Dark Night Sky (500ms GPU opacity) */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #EAF4EE 0%, #E8F3EC 55%, #E3F1E8 100%)",
        }}
        className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? "opacity-0" : "opacity-100"
        }`}
      />
      <div
        style={{
          background:
            "radial-gradient(circle at 86% 10%, rgba(148, 197, 232, 0.09) 0%, transparent 52%), linear-gradient(180deg, #0B151E 0%, #0F1E28 55%, #142930 100%)",
        }}
        className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Theme-Triggered Sun (Light) & Real Lunar-Phase Moon (Dark) */}
      <CelestialSky isDark={isDark} />

      {/* Visible Flowing Breeze Ribbons & Drifting Motes Across Both Mobile & Desktop (z-[1]) */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {BREEZE_RIBBONS.map((ribbon) => (
          <div
            key={ribbon.id}
            style={
              {
                top: ribbon.top,
                left: 0,
                "--ribbon-duration": ribbon.duration,
                animationDelay: ribbon.delay,
              } as React.CSSProperties
            }
            className={`animate-breeze-ribbon pointer-events-none absolute ${ribbon.widthClass}`}
          >
            <svg
              viewBox="0 0 300 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                opacity: isDark ? ribbon.darkOpacity : ribbon.lightOpacity,
              }}
              className="h-9 w-full overflow-visible"
            >
              <defs>
                <linearGradient
                  id={`ribbon-grad-${ribbon.id}`}
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop
                    offset="0%"
                    stopColor={isDark ? ribbon.darkColor : ribbon.lightColor}
                    stopOpacity="0"
                  />
                  <stop
                    offset="22%"
                    stopColor={isDark ? ribbon.darkColor : ribbon.lightColor}
                    stopOpacity="1"
                  />
                  <stop
                    offset="78%"
                    stopColor={isDark ? ribbon.darkColor : ribbon.lightColor}
                    stopOpacity="1"
                  />
                  <stop
                    offset="100%"
                    stopColor={isDark ? ribbon.darkColor : ribbon.lightColor}
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>
              <path
                d={ribbon.pathD}
                stroke={`url(#ribbon-grad-${ribbon.id})`}
                strokeWidth={ribbon.strokeWidth}
                strokeLinecap="round"
              />
              <path
                d={ribbon.accentD}
                stroke={`url(#ribbon-grad-${ribbon.id})`}
                strokeWidth={Math.max(1.05, ribbon.strokeWidth * 0.65)}
                strokeLinecap="round"
                opacity="0.72"
              />
            </svg>
          </div>
        ))}

        {/* 4 Faint Drifting Pollen & Straw Motes */}
        {WIND_MOTES.map((mote) => (
          <span
            key={mote.id}
            style={
              {
                top: mote.top,
                left: 0,
                "--mote-duration": mote.duration,
                animationDelay: mote.delay,
              } as React.CSSProperties
            }
            className={`animate-wind-mote pointer-events-none absolute rounded-full ${
              mote.sizeClass
            } ${
              mote.tone === "gold"
                ? "bg-[#D6C496] opacity-30 dark:bg-[#9C8B69] dark:opacity-35"
                : "bg-[#8EB89E] opacity-25 dark:bg-[#8CD8C4] dark:opacity-30"
            }`}
          />
        ))}
      </div>

      {/* Mobile / Tablet (< lg): Calm Pastel/Muted Botanical Clusters (scaled slim, ambient opacity) */}
      <div
        className={`lg:hidden ${
          fullViewport
            ? "opacity-[0.38] dark:opacity-[0.42]"
            : "opacity-[0.24] dark:opacity-[0.34]"
        }`}
      >
        <div
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(110,231,183,0.18) 0%, transparent 70%)",
          }}
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full"
        />
        <div
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(20,184,166,0.07) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(94,234,212,0.16) 0%, transparent 70%)",
          }}
          className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 origin-bottom">
          {/* Mobile Bottom-Left (slim 0.58 scale) */}
          <div className="pointer-events-none absolute bottom-0 left-0 h-[145px] w-[140px] origin-bottom-left scale-[0.58]">
            <div className="plant-sway-wheat-back pointer-events-none absolute bottom-0 left-0 z-[1] h-[110px] w-[140px]">
              <svg
                viewBox="0 0 140 110"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {MOBILE_LEFT_WHEAT.map((spec) => (
                  <WheatStalkSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
            <div className="plant-sway-tall pointer-events-none absolute bottom-0 left-0 z-[1] h-[145px] w-[140px]">
              <svg
                viewBox="0 0 140 145"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {MOBILE_LEFT_PADDY.map((stalk) => (
                  <PaddyStalkSvg
                    key={stalk.id}
                    stalk={stalk}
                    isDark={isDark}
                    stemWidth={2}
                    groupOpacity={0.94}
                  />
                ))}
              </svg>
            </div>
            <div className="plant-sway-short pointer-events-none absolute bottom-0 left-0 z-[1] h-[80px] w-[140px]">
              <svg
                viewBox="0 0 140 80"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {MOBILE_LEFT_PULSE.map((spec) => (
                  <PulseSprigSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
          </div>

          {/* Mobile Bottom-Right (slim 0.58 scale) */}
          <div className="pointer-events-none absolute bottom-0 right-0 h-[145px] w-[140px] origin-bottom-right scale-[0.58]">
            <div className="plant-sway-wheat-back pointer-events-none absolute bottom-0 right-0 z-[1] h-[110px] w-[140px]">
              <svg
                viewBox="0 0 140 110"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {MOBILE_RIGHT_WHEAT.map((spec) => (
                  <WheatStalkSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
            <div className="plant-sway-tall pointer-events-none absolute bottom-0 right-0 z-[1] h-[145px] w-[140px]">
              <svg
                viewBox="0 0 140 145"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {MOBILE_RIGHT_PADDY.map((stalk) => (
                  <PaddyStalkSvg
                    key={stalk.id}
                    stalk={stalk}
                    isDark={isDark}
                    stemWidth={2}
                    groupOpacity={0.94}
                  />
                ))}
              </svg>
            </div>
            <div className="plant-sway-short pointer-events-none absolute bottom-0 right-0 z-[1] h-[80px] w-[140px]">
              <svg
                viewBox="0 0 140 80"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {MOBILE_RIGHT_PULSE.map((spec) => (
                  <PulseSprigSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop (lg+): Soft Radial Sky Washes, Faint Dot Grid & Restrained Interlaced Clusters */}
      <div className="hidden lg:block">
        <div
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(110,231,183,0.26) 0%, transparent 70%)",
          }}
          className="absolute -left-20 top-10 h-[440px] w-[440px] rounded-full"
        />
        <div
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(20,184,166,0.09) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(153,246,228,0.26) 0%, transparent 70%)",
          }}
          className="absolute -bottom-28 left-1/3 h-[460px] w-[460px] rounded-full"
        />
        <div
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(45,212,191,0.07) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(253,230,138,0.22) 0%, transparent 70%)",
          }}
          className="absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full"
        />

        {/* Subtle Precision Field Dot Grid */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 h-full w-full opacity-[0.10] dark:opacity-[0.07]"
        >
          <defs>
            <pattern
              id="agri-motion-dot-grid"
              width="34"
              height="34"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="2"
                cy="2"
                r="1.15"
                fill="#8EB89E"
                className="dark:fill-[#2F5446]"
                opacity="0.45"
              />
            </pattern>
          </defs>
          <rect width="1440" height="900" fill="url(#agri-motion-dot-grid)" />
        </svg>

        <div
          className={
            fullViewport
              ? "opacity-[0.38] dark:opacity-[0.42]"
              : "opacity-[0.28] dark:opacity-[0.34]"
          }
        >
          {/* Bottom-Left Interlaced Harvest Cluster (scaled calm 0.82) */}
          <div className="pointer-events-none absolute bottom-0 left-0 h-[265px] w-[340px] origin-bottom-left scale-[0.82]">
            <div className="plant-sway-wheat-back pointer-events-none absolute bottom-0 left-0 z-[1] h-[205px] w-[340px]">
              <svg
                viewBox="0 0 340 205"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_LEFT_WHEAT_BACK.map((spec) => (
                  <WheatStalkSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
            <div className="plant-sway-tall pointer-events-none absolute bottom-0 left-0 z-[1] h-[265px] w-[340px]">
              <svg
                viewBox="0 0 340 265"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_LEFT_PADDY.map(({ geom, opacity }) => (
                  <PaddyStalkSvg
                    key={geom.id}
                    stalk={geom}
                    isDark={isDark}
                    stemWidth={2.1}
                    groupOpacity={opacity}
                  />
                ))}
              </svg>
            </div>
            <div className="plant-sway-wheat pointer-events-none absolute bottom-0 left-0 z-[1] h-[205px] w-[340px]">
              <svg
                viewBox="0 0 340 205"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_LEFT_WHEAT_FRONT.map((spec) => (
                  <WheatStalkSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
            <div className="plant-sway-short pointer-events-none absolute bottom-0 left-0 z-[1] h-[135px] w-[340px]">
              <svg
                viewBox="0 0 340 135"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_LEFT_PULSE.map((spec) => (
                  <PulseSprigSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
          </div>

          {/* Bottom-Right Interlaced Harvest Cluster (scaled calm 0.82) */}
          <div className="pointer-events-none absolute bottom-0 right-0 h-[265px] w-[340px] origin-bottom-right scale-[0.82]">
            <div className="plant-sway-wheat-back pointer-events-none absolute bottom-0 right-0 z-[1] h-[205px] w-[340px]">
              <svg
                viewBox="0 0 340 205"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_RIGHT_WHEAT_BACK.map((spec) => (
                  <WheatStalkSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
            <div className="plant-sway-tall pointer-events-none absolute bottom-0 right-0 z-[1] h-[265px] w-[340px]">
              <svg
                viewBox="0 0 340 265"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                <g
                  transform="translate(260, -190)"
                  className="text-[#8EB89E] opacity-[0.45] dark:text-[#2F5446] dark:opacity-[0.5]"
                >
                  <g className="animate-radar-ccw">
                    <circle
                      cx="0"
                      cy="0"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeDasharray="10 8"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="25"
                      stroke={isDark ? "#827254" : "#BBA778"}
                      strokeWidth="1"
                      strokeDasharray="5 5"
                    />
                    <path
                      d="M0 -32 L6 -6 L32 0 L6 6 L0 32 L-6 6 L-32 0 L-6 -6 Z"
                      stroke="currentColor"
                      strokeWidth="1.1"
                    />
                  </g>
                </g>

                {DESKTOP_RIGHT_PADDY.map(({ geom, opacity }) => (
                  <PaddyStalkSvg
                    key={geom.id}
                    stalk={geom}
                    isDark={isDark}
                    stemWidth={2.1}
                    groupOpacity={opacity}
                  />
                ))}
              </svg>
            </div>
            <div className="plant-sway-wheat pointer-events-none absolute bottom-0 right-0 z-[1] h-[205px] w-[340px]">
              <svg
                viewBox="0 0 340 205"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_RIGHT_WHEAT_FRONT.map((spec) => (
                  <WheatStalkSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
            <div className="plant-sway-short pointer-events-none absolute bottom-0 right-0 z-[1] h-[135px] w-[340px]">
              <svg
                viewBox="0 0 340 135"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                {DESKTOP_RIGHT_PULSE.map((spec) => (
                  <PulseSprigSvg key={spec.id} spec={spec} isDark={isDark} />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Calm Theme-Adaptive Meadow Grass, Distant Horizon Wheat Tufts & Muted Slow Rolling Hay Bale */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[130px] overflow-hidden">
        {/* Merged Low Meadow Wheat Tufts (z-[1], behind rolling hay bale z-[2] -> calm parallax depth) */}
        <div
          className={`hidden lg:block ${
            fullViewport
              ? "opacity-[0.38] dark:opacity-[0.42]"
              : "opacity-[0.28] dark:opacity-[0.34]"
          }`}
        >
          {MEADOW_HORIZON_WHEAT.map(({ posClass, spec }) => (
            <div
              key={spec.id}
              className={`plant-sway-wheat-back pointer-events-none absolute bottom-0 ${posClass} z-[1] h-[110px] w-[72px] origin-bottom scale-[0.82]`}
            >
              <svg
                viewBox="0 0 72 110"
                overflow="visible"
                fill="none"
                className="h-full w-full"
              >
                <WheatStalkSvg spec={spec} isDark={isDark} />
              </svg>
            </div>
          ))}
        </div>

        {/* Back Tall Meadow Grass Layer (64px PC / 44px Mobile, z-[1]) */}
        <div
          className={`grass-back-wrap pointer-events-none absolute bottom-0 left-[-4%] z-[1] h-[44px] w-[108%] lg:h-[64px] ${
            fullViewport
              ? "opacity-[0.38] dark:opacity-[0.42]"
              : "opacity-[0.28] dark:opacity-[0.34]"
          }`}
        >
          <svg
            viewBox="0 0 1440 64"
            overflow="visible"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full text-[#A2C9B0] dark:text-[#1F3E33]"
          >
            <path d={GRASS_BACK_BLADES} fill="currentColor" />
          </svg>
        </div>

        {/* Full-Width Track: Muted, Slow Rolling Cylindrical Hay Bale (z-[2]) */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2] h-[74px] overflow-hidden">
          <div
            className={`animate-hay-travel absolute bottom-0 left-0 origin-bottom scale-[0.65] sm:scale-[0.78] lg:scale-100 ${
              fullViewport
                ? "opacity-[0.54] dark:opacity-[0.56]"
                : "opacity-[0.42] dark:opacity-[0.46]"
            }`}
          >
            <div className="relative flex flex-col items-end">
              <div className="flex items-end">
                {/* 2 Faint Trailing Wind Wisps */}
                <svg
                  viewBox="0 0 56 36"
                  fill="none"
                  className="mb-1.5 -mr-2 h-8 w-12 text-[#998B70] dark:text-[#7A6E56]"
                >
                  <path
                    d="M4 23 Q 22 18, 49 22"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    opacity="0.58"
                  />
                  <path
                    d="M12 13 Q 30 9, 52 14"
                    stroke="currentColor"
                    strokeWidth="1.05"
                    strokeLinecap="round"
                    opacity="0.48"
                  />
                </svg>

                {/* Muted Compact 3D Cylindrical Round Hay Bale (~68x52px PC) */}
                <svg
                  viewBox="0 0 88 62"
                  overflow="visible"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-[52px] w-[68px]"
                >
                  <defs>
                    <linearGradient
                      id="hayBarrelGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={isDark ? "#8C7E63" : "#DDD2BA"}
                      />
                      <stop
                        offset="50%"
                        stopColor={isDark ? "#736750" : "#C9BC9F"}
                      />
                      <stop
                        offset="100%"
                        stopColor={isDark ? "#594F3D" : "#B3A486"}
                      />
                    </linearGradient>
                    <radialGradient id="hayCapGrad" cx="42%" cy="38%" r="60%">
                      <stop
                        offset="0%"
                        stopColor={isDark ? "#96886C" : "#E3D9C4"}
                      />
                      <stop
                        offset="65%"
                        stopColor={isDark ? "#7A6E56" : "#CFC2A6"}
                      />
                      <stop
                        offset="100%"
                        stopColor={isDark ? "#605643" : "#B9AA8D"}
                      />
                    </radialGradient>
                  </defs>

                  {/* Subtle Peeling Straw Tufts */}
                  <path
                    d="M16 12 C 10 8, 4 9, 1 6 M22 9 C 16 4, 11 5, 7 2 M38 8 C 34 4, 29 4, 25 2"
                    stroke={isDark ? "#7A6E56" : "#B3A486"}
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    opacity="0.68"
                  />

                  {/* Cylindrical Barrel Body */}
                  <path
                    d="M31 8 L66 8 C 77 8, 84 20, 84 34 C 84 48, 77 60, 66 60 L31 60 Z"
                    fill="url(#hayBarrelGrad)"
                    stroke={isDark ? "#423B2D" : "#998B70"}
                    strokeWidth="1.45"
                    strokeLinejoin="round"
                  />
                  {/* Muted Side Ribs */}
                  <path
                    d="M38 16 Q 58 14, 75 16 M44 25 Q 63 23, 80 25 M46 34 Q 65 32, 82 34 M44 43 Q 63 42, 80 43 M38 52 Q 58 51, 75 52"
                    stroke={isDark ? "#96886C" : "#EDE4D1"}
                    strokeWidth="1.05"
                    strokeLinecap="round"
                    opacity="0.52"
                  />
                  {/* Two Muted Twine Straps */}
                  <path
                    d="M47 8 C 55 16, 55 52, 47 60 M63 8 C 71 16, 71 52, 63 60"
                    stroke={isDark ? "#4A4233" : "#8F8168"}
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  {isDark && (
                    <path
                      d="M48.2 9 C 56 17, 56 51, 48.2 59 M64.2 9 C 72 17, 72 51, 64.2 59"
                      stroke="#7A6E56"
                      strokeWidth="0.75"
                      strokeLinecap="round"
                      opacity="0.55"
                    />
                  )}

                  {/* Circular Coiled Spiral End-Cap */}
                  <g
                    className="animate-hay-roll"
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "50% 50%",
                    }}
                  >
                    <circle
                      cx="31"
                      cy="34"
                      r="26"
                      fill="url(#hayCapGrad)"
                      stroke={isDark ? "#423B2D" : "#998B70"}
                      strokeWidth="1.55"
                    />
                    <path
                      d="M31 34 C 35 32, 38 36, 34 40 C 28 44, 21 38, 23 29 C 26 19, 39 18, 44 27 C 49 37, 41 49, 29 50 C 16 50, 10 36, 16 23 C 22 12, 38 10, 49 20"
                      stroke={isDark ? "#423B2D" : "#998B70"}
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M31 17 C 40 17, 47 24, 47 34 M17 42 C 22 48, 31 51, 39 48"
                      stroke={isDark ? "#423B2D" : "#998B70"}
                      strokeWidth="1.05"
                      strokeLinecap="round"
                      opacity="0.72"
                    />
                    {/* Subtle Rim Straw Whiskers */}
                    <path
                      d="M31 8 L29 4 M48 16 L53 12 M56 34 L61 33 M48 52 L53 56 M31 60 L33 63 M14 52 L9 56 M5 34 L1 35 M14 16 L9 12"
                      stroke={isDark ? "#7A6E56" : "#998B70"}
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                  </g>
                </svg>
              </div>
              {/* Grounded non-blurred contact shadow pinned permanently at bottom: 0 */}
              <div className="pointer-events-none absolute bottom-0 right-1.5 h-1.5 w-14 rounded-full bg-emerald-950/20 dark:bg-black/45" />
            </div>
          </div>
        </div>

        {/* Front Pastel/Muted Gradient Grass Layer (46px PC / 32px Mobile, z-[3]) */}
        <div
          className={`grass-front-wrap pointer-events-none absolute -bottom-[2px] left-[-4%] z-[3] h-[32px] w-[108%] lg:h-[46px] ${
            fullViewport
              ? "opacity-[0.38] dark:opacity-[0.42]"
              : "opacity-[0.28] dark:opacity-[0.34]"
          }`}
        >
          <svg
            viewBox="0 0 1440 46"
            overflow="visible"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full"
          >
            <defs>
              <linearGradient
                id="frontGrassGrad"
                x1="0"
                y1="1"
                x2="0"
                y2="0"
              >
                <stop
                  offset="0%"
                  stopColor={isDark ? "#2A5243" : "#8AB89B"}
                />
                <stop
                  offset="100%"
                  stopColor={isDark ? "#366654" : "#B0D4BC"}
                />
              </linearGradient>
            </defs>
            <path d={GRASS_FRONT_BLADES} fill="url(#frontGrassGrad)" />
          </svg>
        </div>

        {/* Subtle 8px Ground Strip (soft pastel sage Light / muted pine-sage Dark, z-[3]) */}
        <div
          className={`pointer-events-none absolute bottom-0 left-0 right-0 z-[3] h-[8px] bg-gradient-to-t from-[#8BB39A] via-[#8BB39A]/70 to-transparent dark:from-[#183027] dark:via-[#183027]/75 dark:to-transparent ${
            fullViewport
              ? "opacity-[0.55] dark:opacity-[0.6]"
              : "opacity-[0.45] dark:opacity-[0.52]"
          }`}
        />
      </div>
    </div>
  );
});

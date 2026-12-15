import React from "react";

interface AgriMotionBackgroundProps {
  /** Set true on standalone pages without the desktop sidebar (e.g. login/signup) */
  fullViewport?: boolean;
}

const WIND_SPECKS: Array<{
  id: string;
  top: string;
  variant: "a" | "b";
  delay: string;
  kind: "leaf" | "speck";
}> = [
  { id: "ws1", top: "18%", variant: "a", delay: "0s", kind: "leaf" },
  { id: "ws2", top: "31%", variant: "b", delay: "3.2s", kind: "speck" },
  { id: "ws3", top: "45%", variant: "a", delay: "6.4s", kind: "speck" },
  { id: "ws4", top: "59%", variant: "b", delay: "1.8s", kind: "leaf" },
  { id: "ws5", top: "72%", variant: "a", delay: "8.1s", kind: "speck" },
  { id: "ws6", top: "84%", variant: "b", delay: "4.9s", kind: "leaf" },
  { id: "ws7", top: "24%", variant: "b", delay: "10.2s", kind: "speck" },
];

const STALK_ANCHOR_STYLE: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "50% 100%",
};

// Multi-layered tapered field grass blades leaning gently left -> right across 1440px horizon.
// Roots start at y = 50 (6px buried below viewBox bottom y = 44 inside the static solid ground band).
const GRASS_BACK_BLADES = Array.from({ length: 72 }, (_, i) => {
  const x = i * 20;
  const h = 24 + ((i * 7) % 16);
  const lean = 7 + ((i * 3) % 6);
  return `M${x} 50 Q ${x + lean * 0.4} ${50 - h * 0.55}, ${x + lean} ${
    50 - h
  } Q ${x + lean * 0.7 + 4} ${50 - h * 0.5}, ${x + 7} 50 Z`;
}).join(" ");

const GRASS_FRONT_BLADES = Array.from({ length: 80 }, (_, i) => {
  const x = i * 18 + 6;
  const h = 20 + ((i * 11) % 18);
  const lean = 8 + ((i * 5) % 6);
  return `M${x} 50 Q ${x + lean * 0.45} ${50 - h * 0.55}, ${x + lean} ${
    50 - h
  } Q ${x + lean * 0.75 + 3.5} ${50 - h * 0.45}, ${x + 6} 50 Z`;
}).join(" ");

export const AgriMotionBackground = React.memo(function AgriMotionBackground({
  fullViewport = false,
}: AgriMotionBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${
        fullViewport ? "" : "md:left-[var(--sidebar-width,256px)]"
      }`}
    >
      {/* Mobile / Tablet (< lg): Static lightweight corner accents (zero animation lag) */}
      <div className="lg:hidden">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-300/20 blur-2xl dark:bg-emerald-500/10" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-teal-200/20 blur-2xl dark:bg-teal-500/10" />
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute right-2 top-20 h-24 w-24 text-[#059669] opacity-[0.14] dark:text-[#34D399] dark:opacity-[0.12]"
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
            opacity="0.7"
          />
          <path
            d="M66 56C68 35 81 22 97 19C96 38 83 51 66 56Z"
            fill="currentColor"
            opacity="0.6"
          />
        </svg>
        {/* Lightweight static low-grass + solid static ground on mobile/tablet (< lg) */}
        <svg
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          fill="none"
          className="absolute bottom-0 left-0 right-0 z-[1] h-8 w-full text-[#059669] opacity-[0.18] dark:text-[#34D399] dark:opacity-[0.12]"
        >
          <path d={GRASS_FRONT_BLADES} fill="currentColor" />
        </svg>
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2] h-[14px] border-b-[3px] border-emerald-950/25 bg-gradient-to-t from-emerald-900/25 via-emerald-800/15 to-transparent dark:border-emerald-400/20 dark:from-emerald-950/60 dark:via-emerald-900/25 dark:to-transparent" />
      </div>

      {/* Desktop (lg+): Unified left-to-right wind, connected crops & cylindrical rolling hay bale */}
      <div className="hidden lg:block">
        {/* 1. Ambient Organic Light Mesh */}
        <div className="animate-orb-a absolute -left-20 top-10 h-[440px] w-[440px] rounded-full bg-emerald-300/28 blur-3xl dark:bg-emerald-500/10" />
        <div className="animate-orb-b absolute -bottom-28 left-1/3 h-[460px] w-[460px] rounded-full bg-teal-200/28 blur-3xl dark:bg-teal-500/10" />
        <div className="animate-orb-c absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full bg-amber-200/25 blur-3xl dark:bg-teal-400/8" />

        {/* 2. Connecting Horizontal Wind Streamlines & Precision Dot Grid */}
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-[0.22] dark:opacity-[0.14]"
        >
          <defs>
            <pattern
              id="agri-motion-dot-grid"
              width="30"
              height="30"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="2"
                cy="2"
                r="1.1"
                className="fill-[#059669] dark:fill-[#34D399]"
                opacity="0.45"
              />
            </pattern>
            <linearGradient id="windFadeEmerald" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#059669" stopOpacity="0" />
              <stop offset="22%" stopColor="#059669" stopOpacity="0.9" />
              <stop offset="78%" stopColor="#0F766E" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="windFadeTeal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0F766E" stopOpacity="0" />
              <stop offset="25%" stopColor="#10B981" stopOpacity="0.85" />
              <stop offset="75%" stopColor="#2DD4BF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="windFadeAmber" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D97706" stopOpacity="0" />
              <stop offset="25%" stopColor="#D97706" stopOpacity="0.7" />
              <stop offset="75%" stopColor="#10B981" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="1440" height="900" fill="url(#agri-motion-dot-grid)" />

          <g fill="none" strokeLinecap="round">
            <path
              d="M-60 175 C 240 120, 520 220, 820 155 C 1100 95, 1300 185, 1500 140"
              stroke="url(#windFadeEmerald)"
              strokeWidth="1.9"
              strokeDasharray="14 14"
              className="animate-stream-flow"
            />
            <path
              d="M-50 365 C 260 315, 540 420, 860 350 C 1140 290, 1320 385, 1510 340"
              stroke="url(#windFadeTeal)"
              strokeWidth="1.8"
              strokeDasharray="10 10"
              className="animate-stream-flow-slow"
            />
            <path
              d="M-60 565 C 250 515, 550 615, 860 545 C 1140 485, 1330 575, 1510 530"
              stroke="url(#windFadeEmerald)"
              strokeWidth="1.7"
              strokeDasharray="14 14"
              className="animate-stream-flow"
            />
            <path
              d="M-40 745 C 250 695, 540 790, 850 725 C 1120 670, 1310 755, 1500 715"
              stroke="url(#windFadeAmber)"
              strokeWidth="1.6"
              strokeDasharray="10 10"
              className="animate-stream-flow-slow"
            />
          </g>
        </svg>

        {/* 3. Drifting Breeze Specks & Tiny Leaves */}
        {WIND_SPECKS.map((sp) => (
          <div
            key={sp.id}
            style={{ top: sp.top, left: 0, animationDelay: sp.delay }}
            className={`absolute ${
              sp.variant === "a" ? "animate-wind-speck-a" : "animate-wind-speck-b"
            } opacity-[0.22] dark:opacity-[0.14]`}
          >
            {sp.kind === "leaf" ? (
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-[#059669] dark:text-[#34D399]"
                fill="currentColor"
              >
                <path d="M19 4C11 5 6 10 5 18C13 17 18 12 19 4Z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 12 12"
                className="h-2.5 w-2.5 text-[#0F766E] dark:text-[#2DD4BF]"
                fill="currentColor"
              >
                <path d="M6 2 C8.2 2, 10 3.8, 10 6 C10 8.2, 8.2 10, 6 10 C3.8 10, 2 8.2, 2 6 C2 3.8, 3.8 2, 6 2 Z" />
              </svg>
            )}
          </div>
        ))}

        {/* 4. Full-Width Track: 3D Angled Cylindrical Rolling Hay Bale resting cleanly on static ground band */}
        <div className="pointer-events-none absolute bottom-[6px] left-0 right-0 z-[3] h-28 overflow-hidden">
          <div className="animate-hay-travel absolute bottom-0 left-0 opacity-[0.42] dark:opacity-[0.26]">
            {/* Grounded non-rotating contact shadow */}
            <div className="relative flex flex-col items-end">
              <div className="animate-hay-bounce flex items-center">
                {/* 3 Soft Curved Wind Wisps Trailing Behind */}
                <svg
                  viewBox="0 0 56 36"
                  fill="none"
                  className="-mr-2 h-9 w-14 text-[#B97A24] dark:text-[#E7B95A]"
                >
                  <path
                    d="M2 24 Q 20 19, 48 23"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.58"
                  />
                  <path
                    d="M10 13 Q 28 9, 52 14"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.44"
                  />
                  <path
                    d="M20 31 Q 36 28, 54 30"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity="0.36"
                  />
                </svg>

                {/* 3D Cylindrical Round Hay Bale (~84x68 angled side-profile) */}
                <svg
                  viewBox="0 0 88 72"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-[68px] w-[84px]"
                >
                  <defs>
                    <linearGradient
                      id="hayBarrelGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#E7B95A" />
                      <stop offset="55%" stopColor="#D19538" />
                      <stop offset="100%" stopColor="#B97A24" />
                    </linearGradient>
                    <radialGradient id="hayCapGrad" cx="42%" cy="38%" r="60%">
                      <stop offset="0%" stopColor="#F8D98E" />
                      <stop offset="65%" stopColor="#E7B95A" />
                      <stop offset="100%" stopColor="#C88A2E" />
                    </radialGradient>
                  </defs>

                  {/* Cylindrical Barrel Body */}
                  <path
                    d="M31 11 L65 11 C 76 11, 83 22, 83 36 C 83 50, 76 61, 65 61 L31 61 Z"
                    fill="url(#hayBarrelGrad)"
                    stroke="#8C5916"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  {/* Horizontal Straw Texture Lines along Cylinder */}
                  <path
                    d="M38 19 L74 19 M44 27 L79 27 M46 36 L81 36 M44 45 L79 45 M38 53 L74 53"
                    stroke="#F8D98E"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                  {/* Two Crisp Dark-Tan Baling Twine Bands wrapping around Cylinder */}
                  <path
                    d="M47 11 C 55 18, 55 54, 47 61 M63 11 C 71 18, 71 54, 63 61"
                    stroke="#6F4613"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    opacity="0.88"
                  />

                  {/* Circular Front End-Cap (spins cleanly 0 -> 1800deg synced with horizontal speed) */}
                  <g
                    className="animate-hay-roll"
                    style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
                  >
                    <circle
                      cx="31"
                      cy="36"
                      r="25"
                      fill="url(#hayCapGrad)"
                      stroke="#8C5916"
                      strokeWidth="1.8"
                    />
                    {/* Spiral-wound straw coil lines radiating from center */}
                    <path
                      d="M31 36 C 35 34, 38 38, 34 42 C 28 46, 21 40, 23 31 C 26 21, 39 20, 44 29 C 49 39, 41 51, 29 52 C 16 52, 10 38, 16 25 C 22 14, 38 12, 49 22"
                      stroke="#9C651C"
                      strokeWidth="1.45"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M31 19 C 40 19, 47 26, 47 36 M17 44 C 22 50, 31 53, 39 50"
                      stroke="#784B12"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    {/* Protruding Organic Straw Whiskers around Circumference */}
                    <path
                      d="M31 11 L29 6 M48 18 L53 14 M55 36 L60 35 M48 54 L53 58 M31 61 L33 66 M14 54 L9 58 M6 36 L1 37 M14 18 L9 14"
                      stroke="#9C651C"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </div>
              {/* Non-rotating soft elliptical ground shadow beneath the bale */}
              <div className="mr-1 -mt-1.5 h-2.5 w-16 rounded-full bg-emerald-950/20 blur-[3px] dark:bg-black/45" />
            </div>
          </div>
        </div>

        {/* 5. Bottom-Left Crop Cluster (Paddy + Wheat + Pulses — rooted at y=568 inside static ground) */}
        <svg
          viewBox="-60 -80 420 640"
          overflow="visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute bottom-0 left-0 z-[1] h-[540px] w-[320px] opacity-[0.26] dark:opacity-[0.17]"
        >
          {/* Left Stalk 1: Tall Arching Rice/Paddy (stem + leaves + drooping panicle all connected) */}
          <g
            className="animate-breeze-1 text-[#059669] dark:text-[#34D399]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M42 568 C 48 440, 68 300, 114 165 Q 150 92, 212 106"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M54 432 C 18 392, 8 342, 20 290 C 32 336, 44 384, 56 422 Z"
              fill="currentColor"
              opacity="0.72"
            />
            <path
              d="M78 292 C 118 252, 148 206, 158 158 C 130 198, 100 242, 80 280 Z"
              fill="currentColor"
              opacity="0.64"
            />
            {/* Connected branchlets + spikelet paths directly anchored on panicle spine */}
            <path
              d="M114 165 Q 146 168, 168 192"
              stroke="#D97706"
              className="dark:stroke-[#2DD4BF]"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M156 114 Q 182 118, 200 140"
              stroke="#D97706"
              className="dark:stroke-[#2DD4BF]"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M134 129 c 5,-7 12,-7 14,-1 c -2,6 -9,6 -14,1 Z M156 114 c 6,-6 13,-5 14,1 c -3,6 -9,5 -14,-1 Z M182 106 c 6,-5 13,-2 12,5 c -4,5 -10,2 -12,-5 Z M212 106 c 6,-2 12,3 10,9 c -5,4 -10,-1 -10,-9 Z M143 173 c 6,-5 13,-3 13,3 c -3,5 -10,4 -13,-3 Z M168 192 c 6,-4 12,-1 11,5 c -4,5 -10,2 -11,-5 Z M180 122 c 6,-5 13,-3 12,4 c -4,5 -10,3 -12,-4 Z M200 140 c 6,-4 12,-1 11,6 c -4,4 -10,1 -11,-6 Z"
              fill="#D97706"
              className="dark:fill-[#2DD4BF]"
            />
          </g>

          {/* Left Stalk 2: Golden Wheat Stalk (leaning gently rightward) */}
          <g
            className="animate-breeze-2 text-[#D97706] dark:text-[#FBBF24]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M116 568 C 124 445, 142 330, 168 205 L 184 134"
              stroke="#059669"
              className="dark:stroke-[#34D399]"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M132 418 C 168 384, 192 346, 200 306 C 176 338, 152 374, 134 406 Z"
              fill="#059669"
              className="dark:fill-[#34D399]"
              opacity="0.6"
            />
            <path
              d="M150 302 C 118 272, 100 240, 96 206 C 116 236, 134 266, 150 292 Z"
              fill="#059669"
              className="dark:fill-[#34D399]"
              opacity="0.54"
            />
            {/* Connected wheat ear spine + paired kernels starting directly on centerline */}
            <path
              d="M168 205 L 184 134"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {[
              { x: 169, y: 199, side: -1 },
              { x: 171, y: 190, side: 1 },
              { x: 173, y: 181, side: -1 },
              { x: 175, y: 172, side: 1 },
              { x: 177, y: 163, side: -1 },
              { x: 179, y: 154, side: 1 },
              { x: 181, y: 145, side: -1 },
            ].map((g, i) => (
              <g key={i}>
                <path
                  d={`M${g.x} ${g.y} C ${g.x + g.side * 10} ${g.y - 3}, ${
                    g.x + g.side * 12
                  } ${g.y - 13}, ${g.x + g.side * 5} ${g.y - 19} C ${
                    g.x + g.side * 1
                  } ${g.y - 11}, ${g.x} ${g.y - 5}, ${g.x} ${g.y} Z`}
                  fill="currentColor"
                  opacity="0.92"
                />
                <path
                  d={`M${g.x + g.side * 5} ${g.y - 19} L ${
                    g.x + g.side * 9
                  } ${g.y - 32}`}
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>
            ))}
          </g>

          {/* Left Stalk 3: Arching Medium Paddy Stalk */}
          <g
            className="animate-breeze-3 text-[#0F766E] dark:text-[#2DD4BF]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M186 568 C 192 468, 208 380, 232 292 Q 254 234, 296 236"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M198 446 C 230 416, 250 384, 258 348 C 236 378, 214 408, 199 436 Z"
              fill="currentColor"
              opacity="0.62"
            />
            <path
              d="M247 257 Q 268 266, 282 288"
              stroke="#D97706"
              className="dark:stroke-[#34D399]"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M247 257 c 5,-6 11,-6 13,0 c -2,5 -8,5 -13,0 Z M267 241 c 6,-5 12,-3 12,3 c -3,5 -9,3 -12,-3 Z M296 236 c 6,-2 11,2 10,8 c -4,4 -9,0 -10,-8 Z M266 269 c 5,-4 11,-2 11,4 c -3,4 -9,2 -11,-4 Z M282 288 c 5,-3 10,0 9,5 c -3,4 -8,1 -9,-5 Z"
              fill="#D97706"
              className="dark:fill-[#34D399]"
            />
          </g>

          {/* Left Stalk 4: Connected Pulse / Legume Sprig */}
          <g
            className="animate-breeze-2 text-[#059669] dark:text-[#34D399]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M16 568 C 22 490, 34 422, 56 350"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M29 462 Q 52 444, 72 428"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M52 444 c -4,-8 1,-15 8,-13 c 3,7 -1,14 -8,13 Z M72 428 c 5,-7 13,-5 13,2 c -4,6 -11,4 -13,-2 Z"
              fill="currentColor"
              opacity="0.78"
            />
            <path
              d="M46 449 C 52 463, 61 473, 69 477 C 61 466, 54 456, 48 448 Z"
              fill="#D97706"
              className="dark:fill-[#2DD4BF]"
              opacity="0.86"
            />
            <path
              d="M56 350 c -5,-6 -3,-13 3,-13 c 5,4 3,11 -3,13 Z M56 350 c 6,-5 13,-2 12,4 c -4,5 -11,2 -12,-4 Z"
              fill="currentColor"
              opacity="0.82"
            />
          </g>
        </svg>

        {/* 6. Bottom-Right Crop Cluster (rooted at y=568 inside static ground, SAME Left -> Right Wind Lean) */}
        <svg
          viewBox="-60 -80 420 640"
          overflow="visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute bottom-0 right-0 z-[1] h-[540px] w-[320px] opacity-[0.26] dark:opacity-[0.17]"
        >
          {/* Upper-Right Rotating Precision Compass Accent */}
          <g transform="translate(230, -170)" className="text-[#0F766E] dark:text-[#2DD4BF]">
            <g className="animate-radar-ccw">
              <circle
                cx="0"
                cy="0"
                r="44"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="10 8"
              />
              <circle
                cx="0"
                cy="0"
                r="28"
                stroke="#D97706"
                className="dark:stroke-[#34D399]"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <path
                d="M0 -36 L7 -7 L36 0 L7 7 L0 36 L-7 7 L-36 0 L-7 -7 Z"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </g>
            <path
              d="M230 -173.5 a 3.5 3.5 0 1 0 0 7 a 3.5 3.5 0 1 0 0 -7"
              transform="translate(-230, 170)"
              fill="currentColor"
            />
          </g>

          {/* Right Stalk 1: Tall Golden Wheat Stalk leaning SAME direction (left -> right) */}
          <g
            className="animate-breeze-1 text-[#D97706] dark:text-[#FBBF24]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M172 568 C 180 445, 200 320, 234 188 L 254 114"
              stroke="#059669"
              className="dark:stroke-[#34D399]"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M190 418 C 228 384, 254 346, 264 304 C 238 338, 212 374, 192 408 Z"
              fill="#059669"
              className="dark:fill-[#34D399]"
              opacity="0.64"
            />
            <path
              d="M214 290 C 180 258, 162 224, 158 188 C 178 220, 196 252, 213 280 Z"
              fill="#059669"
              className="dark:fill-[#34D399]"
              opacity="0.58"
            />
            <path
              d="M234 188 L 254 114"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {[
              { x: 236, y: 181, side: -1 },
              { x: 238, y: 172, side: 1 },
              { x: 240, y: 162, side: -1 },
              { x: 243, y: 153, side: 1 },
              { x: 245, y: 143, side: -1 },
              { x: 248, y: 134, side: 1 },
              { x: 250, y: 124, side: -1 },
            ].map((g, i) => (
              <g key={i}>
                <path
                  d={`M${g.x} ${g.y} C ${g.x + g.side * 10} ${g.y - 3}, ${
                    g.x + g.side * 12
                  } ${g.y - 14}, ${g.x + g.side * 5} ${g.y - 20} C ${
                    g.x + g.side * 1
                  } ${g.y - 12}, ${g.x} ${g.y - 5}, ${g.x} ${g.y} Z`}
                  fill="currentColor"
                  opacity="0.92"
                />
                <path
                  d={`M${g.x + g.side * 5} ${g.y - 20} L ${
                    g.x + g.side * 9
                  } ${g.y - 33}`}
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>
            ))}
          </g>

          {/* Right Stalk 2: Arching Paddy Stalk (leaning rightward with the breeze) */}
          <g
            className="animate-breeze-2 text-[#059669] dark:text-[#34D399]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M104 568 C 110 465, 128 365, 162 258 Q 192 194, 248 202"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M118 430 C 154 394, 180 352, 188 308 C 164 344, 138 386, 120 420 Z"
              fill="currentColor"
              opacity="0.68"
            />
            <path
              d="M142 320 C 108 286, 92 250, 88 210 C 108 244, 124 280, 141 310 Z"
              fill="currentColor"
              opacity="0.58"
            />
            <path
              d="M162 258 Q 188 262, 206 284"
              stroke="#D97706"
              className="dark:stroke-[#2DD4BF]"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M198 212 Q 218 220, 232 244"
              stroke="#D97706"
              className="dark:stroke-[#2DD4BF]"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M179 226 c 6,-7 13,-6 14,0 c -3,6 -9,6 -14,0 Z M198 212 c 6,-5 13,-4 14,3 c -3,5 -10,4 -14,-3 Z M221 203 c 7,-4 13,0 12,7 c -4,4 -11,1 -12,-7 Z M248 202 c 7,-2 12,3 10,9 c -5,4 -10,-1 -10,-9 Z M186 266 c 6,-5 13,-3 12,3 c -3,5 -9,3 -12,-3 Z M206 284 c 6,-4 12,-1 11,5 c -4,5 -10,2 -11,-5 Z M216 224 c 6,-5 12,-3 11,4 c -4,5 -9,3 -11,-4 Z M232 244 c 6,-4 11,-1 10,5 c -4,4 -9,1 -10,-5 Z"
              fill="#D97706"
              className="dark:fill-[#2DD4BF]"
            />
          </g>

          {/* Right Stalk 3: Medium Golden Wheat & Foreground Shoot */}
          <g
            className="animate-breeze-3 text-[#D97706] dark:text-[#FBBF24]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M254 568 C 260 490, 272 420, 290 348 L 304 288"
              stroke="#0F766E"
              className="dark:stroke-[#2DD4BF]"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M270 434 C 296 404, 314 374, 320 342 C 300 368, 282 398, 271 426 Z"
              fill="#0F766E"
              className="dark:fill-[#2DD4BF]"
              opacity="0.58"
            />
            <path
              d="M290 348 L 304 288"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {[
              { x: 291, y: 342, side: -1 },
              { x: 293, y: 332, side: 1 },
              { x: 295, y: 322, side: -1 },
              { x: 298, y: 312, side: 1 },
              { x: 300, y: 302, side: -1 },
              { x: 302, y: 293, side: 1 },
            ].map((g, i) => (
              <path
                key={i}
                d={`M${g.x} ${g.y} C ${g.x + g.side * 9} ${g.y - 3}, ${
                  g.x + g.side * 10
                } ${g.y - 12}, ${g.x + g.side * 4} ${g.y - 17} C ${
                  g.x + g.side * 1
                } ${g.y - 10}, ${g.x} ${g.y - 5}, ${g.x} ${g.y} Z`}
                fill="currentColor"
                opacity="0.9"
              />
            ))}
          </g>

          {/* Right Stalk 4: Connected Pulse / Legume Sprig leaning rightward */}
          <g
            className="animate-breeze-1 text-[#059669] dark:text-[#34D399]"
            style={STALK_ANCHOR_STYLE}
          >
            <path
              d="M46 568 C 52 500, 62 442, 82 374"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M58 474 Q 82 458, 102 442"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M82 456 c -4,-8 1,-14 8,-12 c 3,7 -1,13 -8,12 Z M102 442 c 5,-7 12,-5 12,2 c -4,6 -10,4 -12,-2 Z"
              fill="currentColor"
              opacity="0.78"
            />
            <path
              d="M75 462 C 80 475, 88 485, 96 489 C 89 478, 82 468, 77 461 Z"
              fill="#D97706"
              className="dark:fill-[#2DD4BF]"
              opacity="0.86"
            />
            <path
              d="M82 374 c -5,-6 -3,-13 3,-13 c 5,4 3,11 -3,13 Z M82 374 c 6,-5 12,-2 11,4 c -4,5 -10,2 -11,-4 Z"
              fill="currentColor"
              opacity="0.82"
            />
          </g>
        </svg>

        {/* 7. Root-Locked Tip-Swaying Grass Horizon (skewX anchored 50% 100%, buried inside static solid ground) */}
        <svg
          viewBox="0 0 1440 44"
          overflow="visible"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-10 w-full"
        >
          {/* Back grass layer (only upper tips bend smoothly) */}
          <g
            className="grass-back text-[#0F766E] opacity-[0.22] dark:text-[#2DD4BF] dark:opacity-[0.14]"
            style={STALK_ANCHOR_STYLE}
          >
            <path d={GRASS_BACK_BLADES} fill="currentColor" />
          </g>
          {/* Front grass layer (only upper tips bend smoothly) */}
          <g
            className="grass-front text-[#059669] opacity-[0.30] dark:text-[#34D399] dark:opacity-[0.20]"
            style={STALK_ANCHOR_STYLE}
          >
            <path d={GRASS_FRONT_BLADES} fill="currentColor" />
          </g>
        </svg>

        {/* 8. 100% Static, Rock-Solid Ground Horizon (zero wobble, rotation, or shift; roots buried underneath) */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2] h-[14px] border-b-[3px] border-emerald-950/30 bg-gradient-to-t from-emerald-900/25 via-emerald-800/15 to-transparent dark:border-emerald-400/25 dark:from-emerald-950/60 dark:via-emerald-900/25 dark:to-transparent" />
      </div>
    </div>
  );
});

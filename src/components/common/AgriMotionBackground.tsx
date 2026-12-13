import React from "react";

interface AgriMotionBackgroundProps {
  /** Set true on standalone pages without the desktop sidebar (e.g. login/signup) */
  fullViewport?: boolean;
}

const FLOATING_PARTICLES: Array<{
  id: string;
  side: "left" | "right";
  kind: "leaf" | "pollen" | "dew";
  top: string;
  offset: string;
  variant: "a" | "b";
  delay: string;
}> = [
  { id: "p1", side: "left", kind: "leaf", top: "18%", offset: "2.5%", variant: "a", delay: "0s" },
  { id: "p2", side: "left", kind: "pollen", top: "32%", offset: "5.5%", variant: "b", delay: "2.2s" },
  { id: "p3", side: "left", kind: "dew", top: "48%", offset: "3.2%", variant: "a", delay: "4.5s" },
  { id: "p4", side: "left", kind: "pollen", top: "64%", offset: "6.2%", variant: "b", delay: "1.4s" },
  { id: "p5", side: "left", kind: "leaf", top: "78%", offset: "4%", variant: "a", delay: "3.8s" },
  { id: "p6", side: "left", kind: "dew", top: "24%", offset: "8%", variant: "b", delay: "5.5s" },
  { id: "p7", side: "right", kind: "leaf", top: "22%", offset: "3.5%", variant: "b", delay: "0.8s" },
  { id: "p8", side: "right", kind: "dew", top: "38%", offset: "6%", variant: "a", delay: "3.1s" },
  { id: "p9", side: "right", kind: "pollen", top: "54%", offset: "2.8%", variant: "b", delay: "5.2s" },
  { id: "p10", side: "right", kind: "leaf", top: "68%", offset: "5.8%", variant: "a", delay: "1.9s" },
  { id: "p11", side: "right", kind: "pollen", top: "14%", offset: "7.5%", variant: "a", delay: "4.1s" },
  { id: "p12", side: "right", kind: "dew", top: "82%", offset: "4.5%", variant: "b", delay: "2.7s" },
];

export function AgriMotionBackground({
  fullViewport = false,
}: AgriMotionBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${
        fullViewport ? "" : "md:left-[var(--sidebar-width,256px)]"
      }`}
    >
      {/* 1. Drifting Ambient Light Mesh (3 enriched orbs giving Apple/ColorOS glass visible depth) */}
      <div className="animate-orb-a absolute -left-20 top-10 h-[440px] w-[440px] rounded-full bg-emerald-300/35 blur-3xl dark:bg-emerald-500/18" />
      <div className="animate-orb-b absolute -bottom-28 left-1/3 h-[460px] w-[460px] rounded-full bg-teal-200/35 blur-3xl dark:bg-teal-500/15" />
      <div className="animate-orb-c absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full bg-amber-200/35 blur-3xl dark:bg-amber-400/12" />

      {/* 2. Center Canvas Topographic Contours & Flowing Wind Streamlines */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.16] dark:opacity-[0.18]"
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
              r="1.15"
              className="fill-[#059669] dark:fill-[#34D399]"
              opacity="0.5"
            />
          </pattern>
        </defs>

        <rect width="1440" height="900" fill="url(#agri-motion-dot-grid)" />

        {/* Static Organic Contour Curves */}
        <g
          strokeLinecap="round"
          strokeWidth="1.5"
          className="stroke-[#059669] dark:stroke-[#34D399]"
        >
          <path d="M-80 210 C 210 90, 480 310, 790 185 C 1080 65, 1280 245, 1520 155" />
          <path d="M-60 470 C 240 365, 510 565, 830 435 C 1110 320, 1310 510, 1540 415" />
          <path d="M-90 735 C 210 620, 500 810, 820 690 C 1100 585, 1300 765, 1520 675" />
          <ellipse cx="320" cy="240" rx="190" ry="70" opacity="0.55" />
          <ellipse cx="1120" cy="610" rx="220" ry="80" opacity="0.55" />
        </g>

        {/* Continuous Flowing Wind Streamlines */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M-60 150 C 220 65, 520 235, 820 130 C 1100 35, 1290 190, 1520 105"
            strokeWidth="2"
            strokeDasharray="16 14"
            className="animate-stream-flow stroke-[#0F766E] dark:stroke-[#2DD4BF]"
          />
          <path
            d="M-40 390 C 250 290, 540 465, 860 350 C 1130 250, 1320 405, 1540 320"
            strokeWidth="1.8"
            strokeDasharray="12 16"
            className="animate-stream-flow-slow stroke-[#059669] dark:stroke-[#34D399]"
          />
          <path
            d="M-50 645 C 240 550, 540 710, 850 595 C 1120 495, 1310 645, 1530 565"
            strokeWidth="1.8"
            strokeDasharray="14 18"
            className="animate-stream-flow stroke-[#D97706] dark:stroke-[#FBBF24]"
          />
        </g>
      </svg>

      {/* 3. Left White-Space Gutter Motion Graphics: Radar Arc + Swaying Paddy & Golden Wheat */}
      <div className="absolute bottom-0 left-0 top-0 w-24 opacity-[0.26] dark:opacity-[0.20] sm:w-32 lg:w-48 lg:opacity-[0.30] xl:w-56">
        <svg
          viewBox="0 0 220 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMinYMid slice"
          className="h-full w-full"
        >
          {/* Upper-Left Rotating Agri-Telemetry Ring */}
          <g transform="translate(56, 155)" className="text-[#059669] dark:text-[#34D399]">
            <g className="animate-radar-cw">
              <circle
                cx="0"
                cy="0"
                r="48"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeDasharray="10 8"
              />
              <circle
                cx="0"
                cy="0"
                r="32"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="4 6"
                opacity="0.8"
              />
              <path
                d="M0 -56 L0 -42 M0 42 L0 56 M-56 0 L-42 0 M42 0 L56 0"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
            <circle cx="0" cy="0" r="4" fill="currentColor" />
          </g>

          {/* Flowing Side-Margin Wind Curve */}
          <path
            d="M12 240 C 86 340, 22 470, 96 580"
            stroke="#0F766E"
            strokeWidth="1.8"
            strokeDasharray="10 10"
            strokeLinecap="round"
            className="animate-stream-flow dark:stroke-[#2DD4BF]"
          />

          {/* Bottom-Left Swaying Golden Wheat & Paddy Cluster */}
          <g className="animate-breeze-1 text-[#059669] dark:text-[#34D399]">
            <path
              d="M36 900 C 42 750, 56 600, 74 445"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M46 745 C 12 702, 2 658, 12 612 C 28 650, 40 694, 48 732 Z"
              fill="currentColor"
              opacity="0.65"
            />
            <path
              d="M58 615 C 94 576, 118 538, 124 494 C 102 528, 78 568, 60 602 Z"
              fill="currentColor"
              opacity="0.6"
            />
            {/* Paddy Panicle */}
            <path
              d="M72 452 C 94 468, 108 494, 112 526"
              stroke="#D97706"
              className="dark:stroke-[#FBBF24]"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <g fill="#D97706" className="dark:fill-[#FBBF24]">
              <ellipse cx="74" cy="446" rx="5.5" ry="12" transform="rotate(14 74 446)" />
              <ellipse cx="90" cy="466" rx="5" ry="11" transform="rotate(26 90 466)" />
              <ellipse cx="102" cy="488" rx="5" ry="11" transform="rotate(20 102 488)" />
              <ellipse cx="110" cy="512" rx="4.5" ry="10" transform="rotate(14 110 512)" />
              <ellipse cx="58" cy="472" rx="5" ry="11" transform="rotate(-18 58 472)" />
              <ellipse cx="48" cy="496" rx="4.8" ry="10.5" transform="rotate(-14 48 496)" />
            </g>
          </g>

          {/* Secondary Taller Golden Wheat Stalk */}
          <g className="animate-breeze-2 text-[#D97706] dark:text-[#FBBF24]">
            <path
              d="M96 900 C 106 790, 124 685, 138 568"
              stroke="#0F766E"
              className="dark:stroke-[#2DD4BF]"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M108 770 C 142 734, 166 702, 174 666 C 152 694, 128 726, 110 758 Z"
              fill="#059669"
              className="dark:fill-[#34D399]"
              opacity="0.55"
            />
            <ellipse cx="136" cy="574" rx="5" ry="11" transform="rotate(8 136 574)" fill="currentColor" />
            <ellipse cx="123" cy="592" rx="5" ry="11" transform="rotate(-22 123 592)" fill="currentColor" />
            <ellipse cx="144" cy="596" rx="5" ry="11" transform="rotate(22 144 596)" fill="currentColor" />
            <ellipse cx="122" cy="616" rx="4.8" ry="10.5" transform="rotate(-20 122 616)" fill="currentColor" />
            <ellipse cx="143" cy="620" rx="4.8" ry="10.5" transform="rotate(20 143 620)" fill="currentColor" />
          </g>

          {/* Lower-Left Slender Rice Blade */}
          <g className="animate-breeze-3 text-[#0F766E] dark:text-[#2DD4BF]">
            <path
              d="M150 900 C 156 832, 168 774, 184 720"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M158 830 C 130 798, 116 772, 112 742 C 132 768, 148 796, 160 820 Z"
              fill="currentColor"
              opacity="0.55"
            />
          </g>
        </svg>
      </div>

      {/* 4. Right White-Space Gutter Motion Graphics: Agri-Compass Arc + Swaying Leaf & Wheat */}
      <div className="absolute bottom-0 right-0 top-0 w-24 opacity-[0.26] dark:opacity-[0.20] sm:w-32 lg:w-48 lg:opacity-[0.30] xl:w-56">
        <svg
          viewBox="0 0 220 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMaxYMid slice"
          className="h-full w-full"
        >
          {/* Upper-Right Slowly Rotating Precision Agri-Compass */}
          <g transform="translate(152, 150)" className="text-[#0F766E] dark:text-[#2DD4BF]">
            <g className="animate-radar-ccw">
              <circle
                cx="0"
                cy="0"
                r="50"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeDasharray="12 7"
              />
              <circle
                cx="0"
                cy="0"
                r="34"
                stroke="#D97706"
                className="dark:stroke-[#FBBF24]"
                strokeWidth="1.3"
                strokeDasharray="5 6"
              />
              <path
                d="M0 -42 L9 -10 L42 0 L9 10 L0 42 L-9 10 L-42 0 L-9 -10 Z"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </g>
            <circle cx="0" cy="0" r="4" fill="currentColor" />
          </g>

          {/* Mid-Right Swaying Botanical Leaf-Vein Sketch */}
          <g transform="translate(88, 325)" className="text-[#059669] dark:text-[#34D399]">
            <g className="animate-breeze-2">
              <path
                d="M96 18 C 34 38, 10 105, 18 192 C 74 182, 118 128, 118 52 C 118 36, 108 24, 96 18 Z"
                stroke="currentColor"
                strokeWidth="2"
                fill="currentColor"
                fillOpacity="0.14"
              />
              <path d="M18 192 C 48 134, 74 78, 96 18" stroke="currentColor" strokeWidth="1.6" />
              <path d="M40 152 L24 120 M56 122 L34 86 M72 90 L52 58" stroke="currentColor" strokeWidth="1.25" />
              <path d="M42 150 L78 142 M58 120 L98 110 M74 88 L110 78" stroke="currentColor" strokeWidth="1.25" />
              <path d="M18 192 L4 242" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </g>

          {/* Flowing Wind Stream along Right Margin */}
          <path
            d="M204 250 C 130 350, 198 465, 122 570"
            stroke="#D97706"
            strokeWidth="1.7"
            strokeDasharray="10 11"
            strokeLinecap="round"
            className="animate-stream-flow-slow dark:stroke-[#FBBF24]"
          />

          {/* Bottom-Right Swaying Paddy & Golden Wheat Cluster */}
          <g className="animate-breeze-1 text-[#059669] dark:text-[#34D399]">
            <path
              d="M174 900 C 168 770, 152 650, 134 525"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M162 765 C 194 726, 208 688, 202 648 C 184 682, 170 720, 160 755 Z"
              fill="currentColor"
              opacity="0.65"
            />
            <path
              d="M148 645 C 114 612, 92 578, 88 538 C 108 570, 130 604, 146 634 Z"
              fill="currentColor"
              opacity="0.6"
            />
            <g fill="#D97706" className="dark:fill-[#FBBF24]">
              <ellipse cx="134" cy="526" rx="5" ry="11.5" transform="rotate(-14 134 526)" />
              <ellipse cx="120" cy="548" rx="4.8" ry="10.5" transform="rotate(-24 120 548)" />
              <ellipse cx="144" cy="550" rx="4.8" ry="10.5" transform="rotate(20 144 550)" />
              <ellipse cx="116" cy="574" rx="4.5" ry="10" transform="rotate(-22 116 574)" />
              <ellipse cx="142" cy="576" rx="4.5" ry="10" transform="rotate(22 142 576)" />
            </g>
          </g>

          <g className="animate-breeze-3 text-[#0F766E] dark:text-[#2DD4BF]">
            <path
              d="M108 900 C 102 820, 92 755, 78 692"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M98 815 C 68 784, 52 758, 46 728 C 66 752, 84 780, 96 806 Z"
              fill="currentColor"
              opacity="0.55"
            />
          </g>
        </svg>
      </div>

      {/* 5. Floating Botanical & Weather Particles (Leaves, Golden Pollen Dots, Dew Glints) */}
      <div className="hidden sm:block">
        {FLOATING_PARTICLES.map((p) => (
          <div
            key={p.id}
            style={{
              top: p.top,
              [p.side]: p.offset,
              animationDelay: p.delay,
            }}
            className={`absolute ${
              p.variant === "a" ? "animate-particle-a" : "animate-particle-b"
            } opacity-[0.30] dark:opacity-[0.22]`}
          >
            {p.kind === "leaf" ? (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-[#059669] dark:text-[#34D399]"
                fill="currentColor"
              >
                <path d="M19 4C11 5 6 10 5 18C13 17 18 12 19 4Z" />
              </svg>
            ) : p.kind === "pollen" ? (
              <svg
                viewBox="0 0 12 12"
                className="h-3 w-3 text-[#D97706] dark:text-[#FBBF24]"
                fill="currentColor"
              >
                <circle cx="6" cy="6" r="4" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 20"
                className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]"
                fill="currentColor"
              >
                <path d="M8 1C8 1 14 8.5 14 13C14 16.3 11.3 19 8 19C4.7 19 2 16.3 2 13C2 8.5 8 1 8 1Z" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

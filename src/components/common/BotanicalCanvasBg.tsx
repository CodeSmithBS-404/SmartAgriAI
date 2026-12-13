import React from "react";

/**
 * Fixed, non-interactive Agri-Tech Topographic Botanical Canvas rendered behind
 * the entire app shell for frosted-glass depth at 60fps.
 */
export function BotanicalCanvasBg() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Subtle Ambient Organic Mesh Glows */}
      <div className="absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full bg-amber-300/20 blur-3xl dark:bg-emerald-500/12" />
      <div className="absolute -bottom-32 -left-24 h-[460px] w-[460px] rounded-full bg-emerald-400/18 blur-3xl dark:bg-teal-500/10" />
      <div className="hidden absolute left-1/2 top-1/3 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-emerald-300/10 blur-3xl dark:block dark:bg-emerald-400/[0.06]" />

      {/* Topographic Farm Contour Lines + Subtle Dot Grid */}
      <svg
        className="h-full w-full text-[#064E3B] opacity-[0.045] dark:text-emerald-300 dark:opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="agri-dot-grid"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill="currentColor" opacity="0.55" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#agri-dot-grid)" />
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        >
          <path d="M-120 180 C 160 80, 380 290, 680 170 C 980 50, 1220 260, 1600 140" />
          <path d="M-100 260 C 200 150, 420 360, 720 235 C 1020 110, 1260 320, 1620 210" />
          <path d="M-80 350 C 230 245, 460 445, 760 315 C 1060 185, 1300 390, 1640 290" />
          <path d="M-120 560 C 180 460, 440 660, 740 530 C 1040 400, 1280 610, 1620 490" />
          <path d="M-90 650 C 210 540, 470 740, 780 615 C 1080 490, 1320 695, 1640 575" />
          <path d="M-60 745 C 240 635, 510 830, 820 705 C 1120 580, 1360 780, 1660 665" />
          <ellipse cx="260" cy="210" rx="180" ry="72" opacity="0.65" />
          <ellipse cx="260" cy="210" rx="115" ry="44" opacity="0.55" />
          <ellipse cx="1140" cy="590" rx="220" ry="86" opacity="0.65" />
          <ellipse cx="1140" cy="590" rx="140" ry="52" opacity="0.55" />
        </g>
      </svg>

      {/* Left Margin Editorial Artwork: Swaying Wheat / Paddy Stalks, Panicles & Contour Rings */}
      <svg
        viewBox="0 0 220 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute bottom-0 left-0 top-0 hidden h-full w-40 text-[#064E3B] opacity-[0.07] dark:text-emerald-300 dark:opacity-[0.10] lg:block xl:w-52"
        preserveAspectRatio="xMinYMid slice"
      >
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {/* Concentric Contour Rings framing the left margin */}
          <circle cx="28" cy="210" r="95" strokeWidth="1" strokeDasharray="4 6" opacity="0.55" />
          <circle cx="28" cy="210" r="62" strokeWidth="1" opacity="0.45" />
          <circle cx="28" cy="210" r="30" strokeWidth="1" opacity="0.35" />

          {/* Tall Swaying Wheat / Paddy Stalk 1 */}
          <g className="animate-botanical-sway-a">
            <path d="M46 890 C 52 720, 62 560, 82 380 C 92 290, 96 220, 88 150" strokeWidth="1.8" />
            <path d="M56 710 C 24 670, 12 630, 18 590 C 34 622, 48 662, 58 695" strokeWidth="1.4" />
            <path d="M68 545 C 102 510, 126 472, 134 432 C 110 462, 86 500, 70 532" strokeWidth="1.4" />
            <path d="M84 370 C 48 335, 28 298, 22 256 C 48 286, 68 320, 82 356" strokeWidth="1.4" />
            <g strokeWidth="1.4">
              <ellipse cx="80" cy="182" rx="6" ry="13" transform="rotate(-24 80 182)" />
              <ellipse cx="97" cy="192" rx="6" ry="13" transform="rotate(22 97 192)" />
              <ellipse cx="78" cy="212" rx="6" ry="13" transform="rotate(-26 78 212)" />
              <ellipse cx="97" cy="222" rx="6" ry="13" transform="rotate(24 97 222)" />
              <ellipse cx="76" cy="242" rx="6" ry="13" transform="rotate(-24 76 242)" />
              <ellipse cx="96" cy="252" rx="6" ry="13" transform="rotate(24 96 252)" />
              <ellipse cx="88" cy="154" rx="5.5" ry="12" transform="rotate(-4 88 154)" />
              <path d="M88 140 L85 112" strokeWidth="1" opacity="0.7" />
              <path d="M74 170 L60 144" strokeWidth="1" opacity="0.7" />
              <path d="M104 180 L118 156" strokeWidth="1" opacity="0.7" />
            </g>
          </g>

          {/* Secondary Shorter Paddy Stalk */}
          <g className="animate-botanical-sway-b">
            <path d="M108 895 C 112 770, 126 655, 144 545 C 154 480, 150 430, 142 390" strokeWidth="1.5" opacity="0.85" />
            <path d="M120 740 C 152 708, 174 676, 182 642 C 160 668, 138 698, 122 728" strokeWidth="1.25" opacity="0.85" />
            <path d="M138 595 C 110 568, 92 542, 88 510 C 106 534, 124 560, 138 585" strokeWidth="1.25" opacity="0.85" />
            <g strokeWidth="1.25" opacity="0.85">
              <ellipse cx="136" cy="420" rx="5" ry="10.5" transform="rotate(-22 136 420)" />
              <ellipse cx="151" cy="428" rx="5" ry="10.5" transform="rotate(22 151 428)" />
              <ellipse cx="136" cy="446" rx="5" ry="10.5" transform="rotate(-22 136 446)" />
              <ellipse cx="152" cy="454" rx="5" ry="10.5" transform="rotate(22 152 454)" />
              <ellipse cx="143" cy="396" rx="4.5" ry="10" transform="rotate(-6 143 396)" />
            </g>
          </g>

          {/* Lower Field Elevation Contour Arcs */}
          <path d="M0 780 Q 82 745 168 815" strokeWidth="1.1" strokeDasharray="3 5" opacity="0.5" />
          <path d="M0 825 Q 92 790 190 865" strokeWidth="1.1" opacity="0.4" />
        </g>
      </svg>

      {/* Right Margin Editorial Artwork: Botanical Leaf Veins, Terraced Field Curves & Wind-Rose Compass */}
      <svg
        viewBox="0 0 220 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute bottom-0 right-0 top-0 hidden h-full w-40 text-[#064E3B] opacity-[0.07] dark:text-emerald-300 dark:opacity-[0.10] lg:block xl:w-52"
        preserveAspectRatio="xMaxYMid slice"
      >
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {/* Minimal Weather Wind-Rose / Agri-Compass Diagram (Top Right) */}
          <g transform="translate(148, 165)" opacity="0.75">
            <circle cx="0" cy="0" r="52" strokeWidth="1.1" strokeDasharray="4 4" />
            <circle cx="0" cy="0" r="34" strokeWidth="1" opacity="0.6" />
            <path d="M0 -62 L0 62 M-62 0 L62 0" strokeWidth="1" opacity="0.55" />
            <path d="M-38 -38 L38 38 M38 -38 L-38 38" strokeWidth="0.9" opacity="0.35" />
            <path d="M0 -42 L9 -10 L42 0 L9 10 L0 42 L-9 10 L-42 0 L-9 -10 Z" strokeWidth="1.25" />
            <circle cx="0" cy="0" r="4" fill="currentColor" opacity="0.55" />
          </g>

          {/* Botanical Leaf-Vein Sketch (Mid-Right) with Gentle Breeze Sway */}
          <g transform="translate(86, 360)">
            <g className="animate-botanical-sway-c">
              <path
                d="M96 18 C 34 38, 10 105, 18 192 C 74 182, 118 128, 118 52 C 118 36, 108 24, 96 18 Z"
                strokeWidth="1.6"
              />
              <path d="M18 192 C 48 134, 74 78, 96 18" strokeWidth="1.4" />
              <path d="M40 152 L24 120 M56 122 L34 86 M72 90 L52 58" strokeWidth="1.1" opacity="0.8" />
              <path d="M42 150 L78 142 M58 120 L98 110 M74 88 L110 78" strokeWidth="1.1" opacity="0.8" />
              <path d="M18 192 L6 238" strokeWidth="1.5" />
            </g>
          </g>

          {/* Terraced-Field Contour Curves (Bottom Right) */}
          <g opacity="0.8">
            <path d="M220 650 C 148 640, 105 685, 58 725 C 24 755, 10 785, 8 830" strokeWidth="1.35" />
            <path d="M220 695 C 160 688, 122 725, 80 765 C 48 795, 34 825, 30 875" strokeWidth="1.35" />
            <path d="M220 742 C 174 736, 142 768, 105 805 C 76 832, 62 858, 56 898" strokeWidth="1.35" />
            <path d="M220 790 C 186 785, 160 812, 132 845 C 110 870, 98 885, 92 900" strokeWidth="1.2" strokeDasharray="4 5" />
          </g>
        </g>
      </svg>

      {/* Subtle Corner Botanical Flourishes on Mobile / Tablet (< lg) */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute right-2 top-16 h-24 w-24 text-[#064E3B] opacity-[0.06] dark:text-emerald-300 dark:opacity-[0.08] lg:hidden"
      >
        <circle cx="72" cy="48" r="34" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
        <path d="M72 8 L72 88 M32 48 L112 48" stroke="currentColor" strokeWidth="0.9" opacity="0.6" />
        <path d="M72 22 L78 42 L98 48 L78 54 L72 74 L66 54 L46 48 L66 42 Z" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

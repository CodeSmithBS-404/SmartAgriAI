export interface SampleLeafPreset {
  id: "tomato-late-blight" | "rice-blast" | "healthy-wheat";
  label: string;
  crop: string;
  hint: string;
  dataUrl: string;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

const tomatoLateBlightSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EBF3E8"/>
      <stop offset="100%" stop-color="#DCE8D5"/>
    </linearGradient>
    <linearGradient id="leaf1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4E7A44"/>
      <stop offset="65%" stop-color="#3E6B38"/>
      <stop offset="100%" stop-color="#2E5329"/>
    </linearGradient>
    <radialGradient id="lesion1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2A1B12"/>
      <stop offset="60%" stop-color="#5A3921"/>
      <stop offset="85%" stop-color="#B89B3C" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#4E7A44" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg1)"/>
  <path d="M55 245 Q130 190 205 145" stroke="#537944" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M125 200 C95 160, 105 95, 160 72 C220 48, 285 75, 315 115 C325 145, 295 190, 245 215 C195 238, 150 230, 125 200 Z" fill="url(#leaf1)" stroke="#294824" stroke-width="2.5"/>
  <path d="M132 195 Q215 148 302 118" stroke="#8EB37E" stroke-width="3" fill="none" opacity="0.8"/>
  <path d="M165 177 Q175 130 195 95" stroke="#8EB37E" stroke-width="1.8" fill="none" opacity="0.65"/>
  <path d="M205 156 Q220 112 245 88" stroke="#8EB37E" stroke-width="1.8" fill="none" opacity="0.65"/>
  <path d="M185 168 Q215 182 250 195" stroke="#8EB37E" stroke-width="1.8" fill="none" opacity="0.65"/>
  <path d="M235 144 Q265 155 288 168" stroke="#8EB37E" stroke-width="1.8" fill="none" opacity="0.65"/>
  <!-- Water-soaked late blight lesions with chlorotic halos -->
  <ellipse cx="188" cy="128" rx="38" ry="28" transform="rotate(-18 188 128)" fill="url(#lesion1)"/>
  <ellipse cx="262" cy="155" rx="34" ry="26" transform="rotate(15 262 155)" fill="url(#lesion1)"/>
  <ellipse cx="235" cy="96" rx="22" ry="15" transform="rotate(8 235 96)" fill="url(#lesion1)"/>
  <!-- White fungal sporulation ring -->
  <ellipse cx="188" cy="128" rx="22" ry="15" transform="rotate(-18 188 128)" fill="none" stroke="#EAE7DC" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.75"/>
  <ellipse cx="262" cy="155" rx="20" ry="14" transform="rotate(15 262 155)" fill="none" stroke="#EAE7DC" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.7"/>
  <!-- Smaller secondary leaflet -->
  <path d="M88 215 C65 190, 68 155, 95 142 C122 132, 148 150, 148 175 C146 198, 118 220, 88 215 Z" fill="#46723E" stroke="#294824" stroke-width="2"/>
  <circle cx="110" cy="175" r="14" fill="url(#lesion1)"/>
</svg>
`;

const riceBlastSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EDF4EB"/>
      <stop offset="100%" stop-color="#DAE7D4"/>
    </linearGradient>
    <linearGradient id="riceBlade" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#3E7A3B"/>
      <stop offset="50%" stop-color="#559449"/>
      <stop offset="100%" stop-color="#76A853"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg2)"/>
  <!-- Secondary rice blade -->
  <path d="M45 270 Q155 190 315 165 Q175 215 65 282 Z" fill="#488242" stroke="#2D5A2A" stroke-width="1.8" opacity="0.85"/>
  <!-- Main rice leaf blade -->
  <path d="M35 245 C120 155, 225 90, 365 55 C265 118, 175 180, 62 262 Z" fill="url(#riceBlade)" stroke="#2A5427" stroke-width="2.2"/>
  <path d="M48 253 Q195 145 352 62" stroke="#A6CF8B" stroke-width="2.2" fill="none" opacity="0.8"/>
  <!-- Characteristic diamond / spindle-shaped rice blast lesions -->
  <g transform="translate(152 168) rotate(-32)">
    <path d="M-28 0 Q0 -14 28 0 Q0 14 -28 0 Z" fill="#D4B55D" opacity="0.75"/>
    <path d="M-22 0 Q0 -10 22 0 Q0 10 -22 0 Z" fill="#6F321B"/>
    <path d="M-15 0 Q0 -6 15 0 Q0 6 -15 0 Z" fill="#C9C5B8"/>
  </g>
  <g transform="translate(218 126) rotate(-27)">
    <path d="M-32 0 Q0 -15 32 0 Q0 15 -32 0 Z" fill="#D4B55D" opacity="0.75"/>
    <path d="M-25 0 Q0 -11 25 0 Q0 11 -25 0 Z" fill="#682E19"/>
    <path d="M-17 0 Q0 -7 17 0 Q0 7 -17 0 Z" fill="#D0CCC0"/>
  </g>
  <g transform="translate(278 96) rotate(-22)">
    <path d="M-20 0 Q0 -10 20 0 Q0 10 -20 0 Z" fill="#D4B55D" opacity="0.75"/>
    <path d="M-15 0 Q0 -7 15 0 Q0 7 -15 0 Z" fill="#6E311B"/>
    <path d="M-9 0 Q0 -4 9 0 Q0 4 -9 0 Z" fill="#D0CCC0"/>
  </g>
  <g transform="translate(115 202) rotate(-36)">
    <path d="M-18 0 Q0 -9 18 0 Q0 9 -18 0 Z" fill="#6E311B"/>
    <path d="M-11 0 Q0 -5 11 0 Q0 5 -11 0 Z" fill="#CBC7BA"/>
  </g>
</svg>
`;

const healthyWheatSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E9F5EE"/>
      <stop offset="100%" stop-color="#D4ECDE"/>
    </linearGradient>
    <linearGradient id="wheatLeaf" x1="0" y1="0" x2="1" y2="0.5">
      <stop offset="0%" stop-color="#1E6B43"/>
      <stop offset="55%" stop-color="#2D8A56"/>
      <stop offset="100%" stop-color="#45A86E"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg3)"/>
  <!-- Background healthy wheat tillers -->
  <path d="M70 275 C130 180, 210 115, 320 82 C230 135, 160 198, 95 280 Z" fill="#2A7C4E" stroke="#185231" stroke-width="1.8" opacity="0.75"/>
  <path d="M125 280 C185 205, 255 155, 355 135 C270 175, 200 225, 148 282 Z" fill="#358F5B" stroke="#185231" stroke-width="1.8" opacity="0.8"/>
  <!-- Primary healthy wheat leaf -->
  <path d="M40 250 C115 150, 225 80, 360 48 C275 112, 185 182, 72 268 Z" fill="url(#wheatLeaf)" stroke="#154A2C" stroke-width="2.2"/>
  <!-- Crisp parallel veins -->
  <path d="M55 259 Q195 148 345 55" stroke="#9EE0B6" stroke-width="2.4" fill="none" opacity="0.85"/>
  <path d="M50 254 Q188 142 332 54" stroke="#8CD4A6" stroke-width="1.1" fill="none" opacity="0.55"/>
  <path d="M62 263 Q202 155 348 62" stroke="#8CD4A6" stroke-width="1.1" fill="none" opacity="0.55"/>
  <!-- Fresh morning dew drops -->
  <circle cx="192" cy="144" r="4.5" fill="#FFFFFF" opacity="0.65"/>
  <circle cx="190.5" cy="142.5" r="1.5" fill="#FFFFFF" opacity="0.95"/>
  <circle cx="248" cy="108" r="3.5" fill="#FFFFFF" opacity="0.6"/>
</svg>
`;

export const SAMPLE_LEAF_PRESETS: SampleLeafPreset[] = [
  {
    id: "tomato-late-blight",
    label: "Tomato Late Blight",
    crop: "Tomato",
    hint: "Dark water-soaked lesions with yellow halo",
    dataUrl: svgToDataUrl(tomatoLateBlightSvg),
  },
  {
    id: "rice-blast",
    label: "Rice Blast",
    crop: "Rice (Paddy)",
    hint: "Spindle-shaped gray lesions with brown border",
    dataUrl: svgToDataUrl(riceBlastSvg),
  },
  {
    id: "healthy-wheat",
    label: "Healthy Wheat Leaf",
    crop: "Wheat",
    hint: "Vibrant green blade with clean parallel veins",
    dataUrl: svgToDataUrl(healthyWheatSvg),
  },
];

const KNOWN_NEW_MOON_UTC = Date.UTC(2024, 0, 11, 11, 57, 0);
const SYNODIC_MONTH_DAYS = 29.53058867;
const MS_PER_DAY = 86_400_000;

export interface LunarPhaseInfo {
  /** Normalized cycle progress in [0, 1): 0 = New, 0.25 = First Quarter, 0.5 = Full, 0.75 = Last Quarter */
  phase: number;
  /** Fraction illuminated in [0, 1] */
  illumination: number;
  isWaxing: boolean;
  phaseName: string;
  /** SVG path for the lit portion inside a 100x100 circle centered at (50, 50) with r = 36 */
  litPathD: string | null;
}

function getPhaseName(phase: number): string {
  if (phase < 0.03 || phase >= 0.97) return "New Moon";
  if (phase < 0.22) return "Waxing Crescent";
  if (phase < 0.28) return "First Quarter";
  if (phase < 0.47) return "Waxing Gibbous";
  if (phase < 0.53) return "Full Moon";
  if (phase < 0.72) return "Waning Gibbous";
  if (phase < 0.78) return "Last Quarter";
  return "Waning Crescent";
}

function buildMoonLitPath(phase: number, illumination: number): string | null {
  const cx = 50;
  const cy = 50;
  const r = 36;
  const topY = cy - r;
  const botY = cy + r;

  if (illumination < 0.025) {
    return null;
  }

  if (illumination > 0.975) {
    return `M ${cx} ${topY} A ${r} ${r} 0 0 1 ${cx} ${botY} A ${r} ${r} 0 0 1 ${cx} ${topY} Z`;
  }

  const rxRaw = Math.abs(Math.cos(phase * 2 * Math.PI)) * r;
  const rx = Math.max(0.4, Number(rxRaw.toFixed(2)));
  const isWaxing = phase < 0.5;

  if (isWaxing) {
    // Outer right limb top -> bottom (sweep 1); terminator bottom -> top
    const termSweep = phase < 0.25 ? 0 : 1;
    return `M ${cx} ${topY} A ${r} ${r} 0 0 1 ${cx} ${botY} A ${rx} ${r} 0 0 ${termSweep} ${cx} ${topY} Z`;
  }

  // Waning: outer left limb top -> bottom (sweep 0); terminator bottom -> top
  const termSweep = phase < 0.75 ? 0 : 1;
  return `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} A ${rx} ${r} 0 0 ${termSweep} ${cx} ${topY} Z`;
}

export function getLunarPhaseInfo(date: Date = new Date()): LunarPhaseInfo {
  const elapsedDays = (date.getTime() - KNOWN_NEW_MOON_UTC) / MS_PER_DAY;
  const rawPhase = (elapsedDays / SYNODIC_MONTH_DAYS) % 1;
  const phase = rawPhase < 0 ? rawPhase + 1 : rawPhase;
  const illumination = (1 - Math.cos(phase * 2 * Math.PI)) / 2;

  return {
    phase,
    illumination,
    isWaxing: phase < 0.5,
    phaseName: getPhaseName(phase),
    litPathD: buildMoonLitPath(phase, illumination),
  };
}

import type { WeatherHourlySlot } from "@/lib/types";

export interface OptimalSprayWindowResult {
  startIso: string;
  endIso: string;
  windowLabel: string;
  avgWindKmh: number;
  maxRainProb: number;
  avgHumidity: number;
  avgTemp: number;
  score: number;
  rating: "Optimal" | "Caution";
}

function scoreSingleSpraySlot(slot: WeatherHourlySlot): number {
  // Penalize high wind & rain heavily; reward moderate humidity (45-80%) & mild temp (15-31°C)
  const windPenalty = Math.max(0, slot.windKmh - 4) * 3.8;
  const rainPenalty = slot.rainProb * 1.35;
  const humPenalty =
    slot.humidity < 40
      ? (40 - slot.humidity) * 0.9
      : slot.humidity > 85
        ? (slot.humidity - 85) * 1.1
        : 0;
  const tempPenalty =
    slot.temp > 33 ? (slot.temp - 33) * 2.2 : slot.temp < 10 ? (10 - slot.temp) * 1.5 : 0;

  return Math.max(0, 100 - windPenalty - rainPenalty - humPenalty - tempPenalty);
}

/**
 * Fixed-size Sliding Window (k = 3 contiguous hours / slot groups) over 24h forecast
 * to locate the single safest, highest-scoring contiguous spray window.
 *
 * Note: `weather.hourly48h` entries are 3-hour buckets (`hourOffset: 0, 3, 6, ...`).
 * If hourly 1h slots (`hourOffset: 0, 1, 2, ...`) are passed, it checks k = 3 contiguous 1h slots;
 * if 3h slots are passed, each bucket covers 3 contiguous hours and we evaluate the best 3h slot
 * cleanly using a sliding window across the 24h horizon.
 */
export function findOptimalSprayWindow(
  hourlySlots: readonly WeatherHourlySlot[],
  locale = "en-IN"
): OptimalSprayWindowResult | null {
  if (!hourlySlots || hourlySlots.length === 0) return null;

  const horizon24 = hourlySlots.filter((s) => s.hourOffset >= 0 && s.hourOffset <= 24);
  const pool = horizon24.length > 0 ? horizon24 : hourlySlots.slice(0, 8);
  if (pool.length === 0) return null;

  const stepHours =
    pool.length >= 2
      ? Math.max(1, Math.abs(pool[1].hourOffset - pool[0].hourOffset))
      : 3;

  // For 1h granularity use k = 3 contiguous hours; for 3h buckets each bucket is a 3h block
  const k = stepHours <= 1 ? Math.min(3, pool.length) : 1;

  let bestScore = -1;
  let bestStartIdx = 0;

  // Fixed-size O(n) sliding window sum
  const slotScores = pool.map(scoreSingleSpraySlot);
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += slotScores[i];
  }
  bestScore = windowSum / k;

  for (let i = k; i < pool.length; i++) {
    windowSum += slotScores[i] - slotScores[i - k];
    const avg = windowSum / k;
    if (avg > bestScore) {
      bestScore = avg;
      bestStartIdx = i - k + 1;
    }
  }

  const slice = pool.slice(bestStartIdx, bestStartIdx + k);
  const first = slice[0];
  const avgWindKmh = Math.round(
    slice.reduce((acc, s) => acc + s.windKmh, 0) / slice.length
  );
  const maxRainProb = Math.round(
    Math.max(...slice.map((s) => s.rainProb))
  );
  const avgHumidity = Math.round(
    slice.reduce((acc, s) => acc + s.humidity, 0) / slice.length
  );
  const avgTemp = Math.round(
    slice.reduce((acc, s) => acc + s.temp, 0) / slice.length
  );

  // Skip surfacing an "Optimal 3h Window" if the best window is genuinely unsafe (storm/gale)
  if (maxRainProb >= 60 || avgWindKmh >= 22) {
    return null;
  }

  const startDt = new Date(first.timeIso);
  const spanHours = k === 3 ? 3 : Math.max(3, stepHours);
  const endDt = new Date(startDt.getTime() + spanHours * 3_600_000);

  let windowLabel = `+${first.hourOffset}h – +${first.hourOffset + spanHours}h`;
  if (!Number.isNaN(startDt.getTime()) && !Number.isNaN(endDt.getTime())) {
    try {
      const fmt = (d: Date) =>
        d.toLocaleTimeString(locale, {
          hour: "numeric",
          minute: "2-digit",
        });
      windowLabel = `${fmt(startDt)} – ${fmt(endDt)}`;
    } catch {
      // Keep offset fallback
    }
  }

  return {
    startIso: first.timeIso,
    endIso: endDt.toISOString(),
    windowLabel,
    avgWindKmh,
    maxRainProb,
    avgHumidity,
    avgTemp,
    score: Math.round(bestScore),
    rating: maxRainProb < 20 && avgWindKmh <= 12 ? "Optimal" : "Caution",
  };
}

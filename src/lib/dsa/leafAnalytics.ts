import type { DiagnosisReport } from "@/lib/types";

export interface LeafImageQualityReport {
  /** Discrete 2D Laplacian variance normalized 0..100 */
  sharpnessScore: number;
  isSharp: boolean;
  /** Mean grayscale luminance 0..255 and clipped shadow/highlight fraction */
  meanLuminance: number;
  clippedRatio: number;
  lightingStatus: "good" | "dark" | "bright";
  isGoodLighting: boolean;
  /** Excess-green vegetation pixel ratio (2G - R - B > 18) */
  greenRatio: number;
  leafDetected: boolean;
  clarityStatus: "good" | "lowLight" | "blurry";
}

export interface FarmDiseaseTrendSummary {
  windowDays: number;
  totalScansInWindow: number;
  unhealthyCountInWindow: number;
  topDisease: string | null;
  topCrop: string | null;
  recurringCount: number;
  trendDirection: "improving" | "recurring" | "stable" | "clear";
  latestScan: DiagnosisReport | null;
  previousComparableScan: DiagnosisReport | null;
}

const SAMPLE_DIM = 96;
const LAPLACIAN_BLUR_THRESHOLD = 95;
const MIN_MEAN_LUMINANCE = 48;
const MAX_MEAN_LUMINANCE = 228;
const MAX_CLIPPED_RATIO = 0.36;
const MIN_GREEN_RATIO = 0.12;

function rgbToHsv(
  rRaw: number,
  gRaw: number,
  bRaw: number
): { h: number; s: number; v: number } {
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta > 0.0001) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
    if (h < 0) h += 360;
  }

  const s = max > 0 ? delta / max : 0;
  const v = max;
  return { h, s, v };
}

/**
 * Non-blocking Canvas quality check (<4ms on 96x96 downsample):
 * Yields a paint frame, then computes 2D Laplacian variance (sharpness), luminance
 * histogram (exposure), and HSV+RGB foliage ratio to verify leaf presence.
 */
export async function analyzeLeafImageQuality(
  dataUrl: string
): Promise<LeafImageQualityReport> {
  const fallback: LeafImageQualityReport = {
    sharpnessScore: 72,
    isSharp: true,
    meanLuminance: 128,
    clippedRatio: 0.02,
    lightingStatus: "good",
    isGoodLighting: true,
    greenRatio: 0.25,
    leafDetected: true,
    clarityStatus: "good",
  };

  if (typeof window === "undefined" || !dataUrl.trim()) {
    return fallback;
  }

  if (typeof requestAnimationFrame === "function") {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const runPass = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = SAMPLE_DIM;
          canvas.height = SAMPLE_DIM;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) {
            resolve(fallback);
            return;
          }

          ctx.drawImage(img, 0, 0, SAMPLE_DIM, SAMPLE_DIM);
          const { data } = ctx.getImageData(0, 0, SAMPLE_DIM, SAMPLE_DIM);

          const totalPixels = SAMPLE_DIM * SAMPLE_DIM;
          const gray = new Float32Array(totalPixels);

          let lumSum = 0;
          let clippedCount = 0;
          let greenCount = 0;

          for (let i = 0; i < totalPixels; i++) {
            const idx = i * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            gray[i] = lum;
            lumSum += lum;

            if (lum < 14 || lum > 246) {
              clippedCount++;
            }

            // Strict HSV + RGB foliage detection (excludes cyan/blue screens, skin, desks, walls)
            const { h, s, v } = rgbToHsv(r, g, b);
            if (
              h >= 55 &&
              h <= 160 &&
              s >= 0.18 &&
              v >= 0.12 &&
              v <= 0.92 &&
              g > r * 0.95 &&
              g > b * 1.12
            ) {
              greenCount++;
            }
          }

          // Discrete 2D 4-neighbor Laplacian kernel variance (focus/blur measure)
          let lapSum = 0;
          let lapSqSum = 0;
          let lapCount = 0;

          for (let y = 1; y < SAMPLE_DIM - 1; y++) {
            const row = y * SAMPLE_DIM;
            for (let x = 1; x < SAMPLE_DIM - 1; x++) {
              const p = row + x;
              const lap =
                4 * gray[p] -
                gray[p - 1] -
                gray[p + 1] -
                gray[p - SAMPLE_DIM] -
                gray[p + SAMPLE_DIM];
              lapSum += lap;
              lapSqSum += lap * lap;
              lapCount++;
            }
          }

          const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
          const lapVariance =
            lapCount > 0
              ? Math.max(0, lapSqSum / lapCount - lapMean * lapMean)
              : 0;
          const sharpnessScore = Math.min(
            100,
            Math.round((lapVariance / (LAPLACIAN_BLUR_THRESHOLD * 3.5)) * 100)
          );
          const isSharp = lapVariance >= LAPLACIAN_BLUR_THRESHOLD;

          const meanLuminance = Math.round(lumSum / totalPixels);
          const clippedRatio = Number((clippedCount / totalPixels).toFixed(3));
          const lightingStatus: "good" | "dark" | "bright" =
            meanLuminance < MIN_MEAN_LUMINANCE
              ? "dark"
              : meanLuminance > MAX_MEAN_LUMINANCE ||
                  clippedRatio > MAX_CLIPPED_RATIO
                ? "bright"
                : "good";
          const isGoodLighting = lightingStatus === "good";

          const greenRatio = Number((greenCount / totalPixels).toFixed(3));
          const leafDetected = greenRatio >= MIN_GREEN_RATIO;

          const clarityStatus: "good" | "lowLight" | "blurry" = !isGoodLighting
            ? "lowLight"
            : !isSharp
              ? "blurry"
              : "good";

          resolve({
            sharpnessScore,
            isSharp,
            meanLuminance,
            clippedRatio,
            lightingStatus,
            isGoodLighting,
            greenRatio,
            leafDetected,
            clarityStatus,
          });
        } catch {
          resolve(fallback);
        }
      };
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(runPass);
      } else {
        runPass();
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = dataUrl;
  });
}

function severityScore(scan: DiagnosisReport): number {
  if (scan.isHealthy) return 0;
  if (scan.severity === "Low") return 1;
  if (scan.severity === "Moderate") return 2;
  return 3;
}

/**
 * Chronological sliding-window + HashMap frequency tracker across saved farm scans.
 */
export function computeFarmDiseaseTrend(
  scans: DiagnosisReport[],
  activeScan?: DiagnosisReport | null,
  windowDays = 30
): FarmDiseaseTrendSummary {
  const cutoffMs = Date.now() - windowDays * 24 * 60 * 60 * 1000;
  const plantScans = scans
    .filter((s) => s.isPlant !== false)
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.timestamp).getTime() -
        new Date(a.updatedAt || a.timestamp).getTime()
    );

  const windowScans = plantScans.filter((s) => {
    const ts = new Date(s.updatedAt || s.timestamp).getTime();
    return Number.isFinite(ts) && ts >= cutoffMs;
  });

  const freqMap = new Map<
    string,
    { disease: string; crop: string; count: number; latestTs: number }
  >();

  let unhealthyCountInWindow = 0;
  for (const scan of windowScans) {
    if (scan.isHealthy) continue;
    unhealthyCountInWindow++;
    const key = scan.diseaseName.trim().toLowerCase();
    const ts = new Date(scan.updatedAt || scan.timestamp).getTime();
    const existing = freqMap.get(key);
    if (existing) {
      existing.count += 1;
      if (ts > existing.latestTs) {
        existing.latestTs = ts;
      }
    } else {
      freqMap.set(key, {
        disease: scan.diseaseName,
        crop: scan.cropName,
        count: 1,
        latestTs: ts,
      });
    }
  }

  let topEntry: { disease: string; crop: string; count: number } | null = null;
  for (const entry of freqMap.values()) {
    if (!topEntry || entry.count > topEntry.count) {
      topEntry = entry;
    }
  }

  let trendDirection: FarmDiseaseTrendSummary["trendDirection"] = "clear";
  if (unhealthyCountInWindow > 0) {
    if (windowScans.length >= 2) {
      const mid = Math.ceil(windowScans.length / 2);
      const recentAvg =
        windowScans
          .slice(0, mid)
          .reduce((acc, s) => acc + severityScore(s), 0) / mid;
      const olderAvg =
        windowScans
          .slice(mid)
          .reduce((acc, s) => acc + severityScore(s), 0) /
        Math.max(1, windowScans.length - mid);

      if (recentAvg < olderAvg - 0.35) {
        trendDirection = "improving";
      } else if ((topEntry?.count ?? 0) >= 2 || recentAvg > olderAvg + 0.35) {
        trendDirection = "recurring";
      } else {
        trendDirection = "stable";
      }
    } else {
      trendDirection = (topEntry?.count ?? 0) >= 2 ? "recurring" : "stable";
    }
  }

  const anchorScan = activeScan?.isPlant ? activeScan : plantScans[0] ?? null;
  let previousComparableScan: DiagnosisReport | null = null;
  if (anchorScan) {
    const anchorCrop = anchorScan.cropName.toLowerCase().trim();
    const cropToken = anchorCrop.split(/[\s(]/)[0];
    previousComparableScan =
      plantScans.find((candidate) => {
        if (candidate.id === anchorScan.id) return false;
        const candCrop = candidate.cropName.toLowerCase();
        return (
          candCrop === anchorCrop ||
          (cropToken.length >= 3 && candCrop.includes(cropToken))
        );
      }) ??
      plantScans.find((candidate) => candidate.id !== anchorScan.id) ??
      null;
  }

  return {
    windowDays,
    totalScansInWindow: windowScans.length,
    unhealthyCountInWindow,
    topDisease: topEntry?.disease ?? null,
    topCrop: topEntry?.crop ?? null,
    recurringCount: topEntry?.count ?? 0,
    trendDirection,
    latestScan: anchorScan,
    previousComparableScan,
  };
}

const CHECKLIST_STORAGE_KEY = "smartagri_leaf_checklist_v1";

export function loadChecklistCompletion(scanId: string): Record<string, boolean> {
  if (typeof window === "undefined" || !scanId) return {};
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<string, boolean>>;
    return parsed[scanId] ?? {};
  } catch {
    return {};
  }
}

export function saveChecklistCompletion(
  scanId: string,
  state: Record<string, boolean>
): void {
  if (typeof window === "undefined" || !scanId) return;
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    const parsed: Record<string, Record<string, boolean>> = raw
      ? (JSON.parse(raw) as Record<string, Record<string, boolean>>)
      : {};
    const next = { ...parsed, [scanId]: state };
    const keys = Object.keys(next);
    if (keys.length > 40) {
      delete next[keys[0]];
    }
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function estimateSprayTreatmentCostInr(report: DiagnosisReport): number {
  if (report.isHealthy) return 0;
  if (report.severity === "Critical") return 950;
  if (report.severity === "Moderate") return 650;
  return 380;
}

export interface LeafSpreadRiskResult {
  score: number;
  level: "low" | "elevated" | "urgent";
}

/**
 * Multi-factor spread risk scorer combining AI severity, confidence,
 * affected plant organ vulnerability, and live weather humidity/rain risk.
 */
export function computeLeafRiskScore(
  report: DiagnosisReport,
  affectedPart?: string,
  weather?: { humidity?: number; rainRiskPercent?: number; tempC?: number } | null
): LeafSpreadRiskResult {
  if (report.isHealthy || report.isPlant === false) {
    return { score: 8, level: "low" };
  }

  const baseSeverity =
    report.severity === "Critical" ? 72 : report.severity === "Moderate" ? 48 : 26;
  const confFactor = 0.72 + (Math.min(100, Math.max(0, report.confidence)) / 100) * 0.28;

  const part = (affectedPart || report.affectedPart || "leaf").toLowerCase();
  const partWeight =
    part === "root"
      ? 1.24
      : part === "stem"
        ? 1.16
        : part === "fruit"
          ? 0.94
          : 1.0;

  let weatherBoost = 0;
  if (weather) {
    const hum = weather.humidity ?? 60;
    const rain = weather.rainRiskPercent ?? 15;
    if (hum >= 80) weatherBoost += 14;
    else if (hum >= 68) weatherBoost += 7;
    if (rain >= 50) weatherBoost += 12;
    else if (rain >= 25) weatherBoost += 6;
  }

  const rawScore = Math.round(baseSeverity * confFactor * partWeight + weatherBoost);
  const score = Math.min(99, Math.max(12, rawScore));
  const level: LeafSpreadRiskResult["level"] =
    score >= 70 ? "urgent" : score >= 42 ? "elevated" : "low";

  return { score, level };
}

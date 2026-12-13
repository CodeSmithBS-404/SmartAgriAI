import type { ActiveCropId, CropStageKey, WeatherResponse } from "./types";

export interface CropLifecycleMeta {
  id: ActiveCropId;
  totalDays: number;
  idealTemp: [number, number];
  stageDayOffsets: Record<CropStageKey, number>;
}

export const CROP_STAGE_ORDER: CropStageKey[] = [
  "sowing",
  "germination",
  "vegetative",
  "flowering",
  "fruiting",
  "harvest",
];

export const ACTIVE_CROP_META: Record<ActiveCropId, CropLifecycleMeta> = {
  wheat: {
    id: "wheat",
    totalDays: 120,
    idealTemp: [12, 26],
    stageDayOffsets: {
      sowing: 5,
      germination: 16,
      vegetative: 45,
      flowering: 76,
      fruiting: 98,
      harvest: 116,
    },
  },
  rice: {
    id: "rice",
    totalDays: 130,
    idealTemp: [22, 34],
    stageDayOffsets: {
      sowing: 6,
      germination: 18,
      vegetative: 52,
      flowering: 84,
      fruiting: 108,
      harvest: 126,
    },
  },
  potato: {
    id: "potato",
    totalDays: 95,
    idealTemp: [14, 25],
    stageDayOffsets: {
      sowing: 5,
      germination: 15,
      vegetative: 38,
      flowering: 58,
      fruiting: 76,
      harvest: 92,
    },
  },
  tomato: {
    id: "tomato",
    totalDays: 105,
    idealTemp: [18, 30],
    stageDayOffsets: {
      sowing: 5,
      germination: 14,
      vegetative: 36,
      flowering: 56,
      fruiting: 80,
      harvest: 100,
    },
  },
  mustard: {
    id: "mustard",
    totalDays: 115,
    idealTemp: [12, 26],
    stageDayOffsets: {
      sowing: 4,
      germination: 14,
      vegetative: 40,
      flowering: 66,
      fruiting: 92,
      harvest: 110,
    },
  },
  maize: {
    id: "maize",
    totalDays: 105,
    idealTemp: [18, 32],
    stageDayOffsets: {
      sowing: 4,
      germination: 12,
      vegetative: 38,
      flowering: 62,
      fruiting: 84,
      harvest: 101,
    },
  },
  tea: {
    id: "tea",
    totalDays: 180,
    idealTemp: [18, 30],
    stageDayOffsets: {
      sowing: 12,
      germination: 30,
      vegetative: 75,
      flowering: 115,
      fruiting: 148,
      harvest: 174,
    },
  },
};

export const ACTIVE_CROP_IDS: ActiveCropId[] = [
  "wheat",
  "rice",
  "potato",
  "tomato",
  "mustard",
  "maize",
  "tea",
];

export const CROP_PROFILE_NAME_EN: Record<ActiveCropId, string> = {
  wheat: "Wheat",
  rice: "Rice / Paddy",
  potato: "Potato",
  tomato: "Tomato",
  mustard: "Mustard",
  maize: "Maize",
  tea: "Tea",
};

export const STAGE_PROFILE_NAME_EN: Record<CropStageKey, string> = {
  sowing: "Sowing",
  germination: "Germination",
  vegetative: "Vegetative",
  flowering: "Flowering",
  fruiting: "Fruiting / Grain Filling",
  harvest: "Harvest Ready",
};

export function inferCropId(raw?: string): ActiveCropId {
  const lower = (raw || "").trim().toLowerCase();
  if (lower.includes("rice") || lower.includes("paddy") || lower.includes("धान") || lower.includes("ধান")) {
    return "rice";
  }
  if (lower.includes("potato") || lower.includes("आलू") || lower.includes("আলু")) {
    return "potato";
  }
  if (lower.includes("tomato") || lower.includes("टमाटर") || lower.includes("টমেটো")) {
    return "tomato";
  }
  if (lower.includes("mustard") || lower.includes("सरसों") || lower.includes("সরিষা")) {
    return "mustard";
  }
  if (lower.includes("maize") || lower.includes("corn") || lower.includes("मक्का") || lower.includes("ভুট্টা")) {
    return "maize";
  }
  if (lower.includes("tea") || lower.includes("चाय") || lower.includes("চা")) {
    return "tea";
  }
  return "wheat";
}

export function inferStageKey(raw?: string): CropStageKey {
  const lower = (raw || "").trim().toLowerCase();
  if (lower.includes("sow") || lower.includes("बुवाई") || lower.includes("বপন")) {
    return "sowing";
  }
  if (lower.includes("germ") || lower.includes("अंकुर") || lower.includes("অঙ্কুর")) {
    return "germination";
  }
  if (lower.includes("flower") || lower.includes("फूल") || lower.includes("ফুল")) {
    return "flowering";
  }
  if (
    lower.includes("fruit") ||
    lower.includes("grain") ||
    lower.includes("दाना") ||
    lower.includes("দানা") ||
    lower.includes("ফল")
  ) {
    return "fruiting";
  }
  if (lower.includes("harvest") || lower.includes("कटाई") || lower.includes("ফসল কাটা")) {
    return "harvest";
  }
  return "vegetative";
}

export function inferStageFromProgress(
  cropId: ActiveCropId,
  daysElapsed: number
): CropStageKey {
  const meta = ACTIVE_CROP_META[cropId];
  const ratio = daysElapsed / meta.totalDays;
  if (ratio <= 0.1) return "sowing";
  if (ratio <= 0.22) return "germination";
  if (ratio <= 0.5) return "vegetative";
  if (ratio <= 0.7) return "flowering";
  if (ratio <= 0.9) return "fruiting";
  return "harvest";
}

export function computeCropStageMetrics(
  cropId: ActiveCropId,
  stageKey: CropStageKey,
  sowingDate?: string
): {
  daysElapsed: number;
  totalDays: number;
  progressPercent: number;
  daysToHarvest: number;
  effectiveStage: CropStageKey;
} {
  const meta = ACTIVE_CROP_META[cropId];
  const totalDays = meta.totalDays;

  if (sowingDate && /^\d{4}-\d{2}-\d{2}$/.test(sowingDate)) {
    const parsedMs = Date.parse(`${sowingDate}T00:00:00`);
    if (Number.isFinite(parsedMs)) {
      const diffDays = Math.floor((Date.now() - parsedMs) / 86400000) + 1;
      const daysElapsed = Math.max(1, Math.min(totalDays, diffDays));
      const progressPercent = Math.min(
        100,
        Math.max(4, Math.round((daysElapsed / totalDays) * 100))
      );
      return {
        daysElapsed,
        totalDays,
        progressPercent,
        daysToHarvest: Math.max(0, totalDays - daysElapsed),
        effectiveStage: inferStageFromProgress(cropId, daysElapsed),
      };
    }
  }

  const daysElapsed = meta.stageDayOffsets[stageKey];
  const progressPercent = Math.min(
    100,
    Math.max(6, Math.round((daysElapsed / totalDays) * 100))
  );
  return {
    daysElapsed,
    totalDays,
    progressPercent,
    daysToHarvest: Math.max(0, totalDays - daysElapsed),
    effectiveStage: stageKey,
  };
}

export function getStageWeatherStatus(
  cropId: ActiveCropId,
  stageKey: CropStageKey,
  weather: WeatherResponse | null
): "good" | "caution" | "avoid" {
  if (!weather) return "good";
  const [minT, maxT] = ACTIVE_CROP_META[cropId].idealTemp;
  const temp = weather.currentTemp;
  const rain = weather.rainRiskPercent;
  const wind = weather.windKmh;

  if (
    (stageKey === "harvest" && rain >= 45) ||
    (stageKey === "flowering" && (rain >= 65 || wind >= 22)) ||
    temp < minT - 6 ||
    temp > maxT + 7
  ) {
    return "avoid";
  }

  if (
    rain >= 35 ||
    wind >= 16 ||
    temp < minT - 2 ||
    temp > maxT + 3
  ) {
    return "caution";
  }

  return "good";
}

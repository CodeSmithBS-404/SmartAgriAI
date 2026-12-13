import type { ActiveCropId, CropStageKey, WeatherResponse } from "./types";

export type ThreatRiskLevel = "low" | "moderate" | "high";

export type PestThreatId =
  | "leafBlast"
  | "bacterialBlight"
  | "brownPlantHopper"
  | "yellowRust"
  | "powderyMildew"
  | "wheatAphids"
  | "lateBlight"
  | "earlyBlight"
  | "potatoAphids"
  | "tomatoLateBlight"
  | "leafCurlVirus"
  | "fruitBorer"
  | "alternariaBlight"
  | "whiteRust"
  | "mustardAphids"
  | "fallArmyworm"
  | "turcicumBlight"
  | "stemBorer"
  | "blisterBlight"
  | "redSpiderMite"
  | "teaMosquitoBug";

export type ThreatTriggerKey =
  | "highHumidityRain"
  | "warmHumidCanopy"
  | "warmDryStress"
  | "coolDew"
  | "stageVulnerability"
  | "mildConditions";

export type DailyTaskKey =
  | "scoutLowerLeaves"
  | "clearDrainage"
  | "pauseFoliarSpray"
  | "morningSprayWindow"
  | "irrigateMorning"
  | "skipIrrigationRain"
  | "checkTopDressing"
  | "monitorAphidsSticky"
  | "checkSoilMoisture"
  | "inspectHarvestReadiness";

export interface CropPestThreat {
  id: PestThreatId;
  risk: ThreatRiskLevel;
  score: number;
  triggerKey: ThreatTriggerKey;
}

export interface DailyFieldTaskTemplate {
  id: string;
  taskKey: DailyTaskKey;
  category: "scouting" | "irrigation" | "spray" | "nutrition";
}

interface ThreatProfile {
  id: PestThreatId;
  type: "fungal" | "bacterial" | "insect";
  idealTempMin: number;
  idealTempMax: number;
  likesHumidity: boolean;
  likesDry: boolean;
  highRiskStages: CropStageKey[];
}

const CROP_THREATS: Record<ActiveCropId, ThreatProfile[]> = {
  rice: [
    {
      id: "leafBlast",
      type: "fungal",
      idealTempMin: 20,
      idealTempMax: 30,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering"],
    },
    {
      id: "bacterialBlight",
      type: "bacterial",
      idealTempMin: 24,
      idealTempMax: 34,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering", "fruiting"],
    },
    {
      id: "brownPlantHopper",
      type: "insect",
      idealTempMin: 25,
      idealTempMax: 34,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["flowering", "fruiting"],
    },
  ],
  wheat: [
    {
      id: "yellowRust",
      type: "fungal",
      idealTempMin: 10,
      idealTempMax: 22,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering"],
    },
    {
      id: "powderyMildew",
      type: "fungal",
      idealTempMin: 16,
      idealTempMax: 25,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering", "fruiting"],
    },
    {
      id: "wheatAphids",
      type: "insect",
      idealTempMin: 18,
      idealTempMax: 28,
      likesHumidity: false,
      likesDry: true,
      highRiskStages: ["flowering", "fruiting"],
    },
  ],
  potato: [
    {
      id: "lateBlight",
      type: "fungal",
      idealTempMin: 12,
      idealTempMax: 24,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering", "fruiting"],
    },
    {
      id: "earlyBlight",
      type: "fungal",
      idealTempMin: 20,
      idealTempMax: 30,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["fruiting", "harvest"],
    },
    {
      id: "potatoAphids",
      type: "insect",
      idealTempMin: 18,
      idealTempMax: 29,
      likesHumidity: false,
      likesDry: true,
      highRiskStages: ["germination", "vegetative"],
    },
  ],
  tomato: [
    {
      id: "tomatoLateBlight",
      type: "fungal",
      idealTempMin: 14,
      idealTempMax: 25,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering", "fruiting"],
    },
    {
      id: "leafCurlVirus",
      type: "insect",
      idealTempMin: 24,
      idealTempMax: 36,
      likesHumidity: false,
      likesDry: true,
      highRiskStages: ["germination", "vegetative", "flowering"],
    },
    {
      id: "fruitBorer",
      type: "insect",
      idealTempMin: 22,
      idealTempMax: 33,
      likesHumidity: false,
      likesDry: false,
      highRiskStages: ["flowering", "fruiting"],
    },
  ],
  mustard: [
    {
      id: "alternariaBlight",
      type: "fungal",
      idealTempMin: 16,
      idealTempMax: 26,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["flowering", "fruiting"],
    },
    {
      id: "whiteRust",
      type: "fungal",
      idealTempMin: 12,
      idealTempMax: 22,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering"],
    },
    {
      id: "mustardAphids",
      type: "insect",
      idealTempMin: 16,
      idealTempMax: 26,
      likesHumidity: false,
      likesDry: true,
      highRiskStages: ["flowering", "fruiting"],
    },
  ],
  maize: [
    {
      id: "fallArmyworm",
      type: "insect",
      idealTempMin: 22,
      idealTempMax: 34,
      likesHumidity: false,
      likesDry: true,
      highRiskStages: ["germination", "vegetative", "flowering"],
    },
    {
      id: "turcicumBlight",
      type: "fungal",
      idealTempMin: 18,
      idealTempMax: 28,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering"],
    },
    {
      id: "stemBorer",
      type: "insect",
      idealTempMin: 22,
      idealTempMax: 32,
      likesHumidity: false,
      likesDry: false,
      highRiskStages: ["germination", "vegetative"],
    },
  ],
  tea: [
    {
      id: "blisterBlight",
      type: "fungal",
      idealTempMin: 15,
      idealTempMax: 25,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "harvest"],
    },
    {
      id: "redSpiderMite",
      type: "insect",
      idealTempMin: 24,
      idealTempMax: 35,
      likesHumidity: false,
      likesDry: true,
      highRiskStages: ["vegetative", "harvest"],
    },
    {
      id: "teaMosquitoBug",
      type: "insect",
      idealTempMin: 20,
      idealTempMax: 30,
      likesHumidity: true,
      likesDry: false,
      highRiskStages: ["vegetative", "flowering", "harvest"],
    },
  ],
};

function clampScore(value: number): number {
  return Math.max(15, Math.min(95, Math.round(value)));
}

export function computeCropPestThreats(
  cropId: ActiveCropId,
  stageKey: CropStageKey,
  weather: WeatherResponse | null,
): CropPestThreat[] {
  const profiles = CROP_THREATS[cropId] ?? CROP_THREATS.rice;
  const temp = weather?.currentTemp ?? 26;
  const humidity = weather?.humidity ?? 65;
  const rain = weather?.rainRiskPercent ?? 25;

  const computed = profiles.map((p): CropPestThreat => {
    let score = 26;
    let triggerKey: ThreatTriggerKey = "mildConditions";

    const inTempWindow = temp >= p.idealTempMin && temp <= p.idealTempMax;
    if (inTempWindow) score += 18;

    if (p.likesHumidity) {
      if (humidity >= 75 && rain >= 45) {
        score += 34;
        triggerKey = "highHumidityRain";
      } else if (humidity >= 70) {
        score += 22;
        triggerKey = temp <= 21 ? "coolDew" : "warmHumidCanopy";
      } else if (rain >= 40) {
        score += 18;
        triggerKey = "highHumidityRain";
      }
    } else if (p.likesDry) {
      if (humidity <= 55 && rain < 25) {
        score += 30;
        triggerKey = "warmDryStress";
      } else if (temp >= 28 && rain < 30) {
        score += 20;
        triggerKey = "warmDryStress";
      }
    } else if (inTempWindow && humidity >= 60) {
      score += 16;
      triggerKey = "warmHumidCanopy";
    }

    if (p.highRiskStages.includes(stageKey)) {
      score += 15;
      if (triggerKey === "mildConditions") {
        triggerKey = "stageVulnerability";
      }
    }

    const finalScore = clampScore(score);
    const risk: ThreatRiskLevel =
      finalScore >= 70 ? "high" : finalScore >= 45 ? "moderate" : "low";

    return {
      id: p.id,
      risk,
      score: finalScore,
      triggerKey,
    };
  });

  return computed.sort((a, b) => b.score - a.score);
}

export function generateDailyFieldTasks(
  cropId: ActiveCropId,
  stageKey: CropStageKey,
  weather: WeatherResponse | null,
): DailyFieldTaskTemplate[] {
  const rain = weather?.rainRiskPercent ?? 20;
  const wind = weather?.windKmh ?? 10;
  const humidity = weather?.humidity ?? 65;
  const temp = weather?.currentTemp ?? 26;

  const tasks: DailyFieldTaskTemplate[] = [];

  // Task 1: Crop scouting tailored to canopy / pest conditions
  if (humidity >= 72 || rain >= 40) {
    tasks.push({
      id: `${cropId}-scout-leaves`,
      taskKey: "scoutLowerLeaves",
      category: "scouting",
    });
  } else {
    tasks.push({
      id: `${cropId}-scout-aphids`,
      taskKey: "monitorAphidsSticky",
      category: "scouting",
    });
  }

  // Task 2: Spraying directive
  if (wind > 15 || rain >= 35) {
    tasks.push({
      id: `${cropId}-spray-pause`,
      taskKey: "pauseFoliarSpray",
      category: "spray",
    });
  } else {
    tasks.push({
      id: `${cropId}-spray-window`,
      taskKey: "morningSprayWindow",
      category: "spray",
    });
  }

  // Task 3: Water / Drainage management
  if (rain >= 50) {
    tasks.push({
      id: `${cropId}-drainage`,
      taskKey: "clearDrainage",
      category: "irrigation",
    });
  } else if (rain >= 30) {
    tasks.push({
      id: `${cropId}-skip-irrigation`,
      taskKey: "skipIrrigationRain",
      category: "irrigation",
    });
  } else if (temp >= 31 || humidity <= 48) {
    tasks.push({
      id: `${cropId}-irrigate`,
      taskKey: "irrigateMorning",
      category: "irrigation",
    });
  } else {
    tasks.push({
      id: `${cropId}-soil-moisture`,
      taskKey: "checkSoilMoisture",
      category: "irrigation",
    });
  }

  // Task 4: Stage-aware nutrition or harvest readiness
  if (stageKey === "harvest" || stageKey === "fruiting") {
    tasks.push({
      id: `${cropId}-harvest-ready`,
      taskKey: "inspectHarvestReadiness",
      category: "nutrition",
    });
  } else {
    tasks.push({
      id: `${cropId}-top-dressing`,
      taskKey: "checkTopDressing",
      category: "nutrition",
    });
  }

  return tasks;
}

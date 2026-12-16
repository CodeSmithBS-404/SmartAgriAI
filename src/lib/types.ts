export type Language = "en" | "hi" | "bn";

export type NavTab =
  | "dashboard"
  | "scanner"
  | "advisor"
  | "chat"
  | "market"
  | "storage"
  | "suggestions"
  | "khata"
  | "history";

export type SpraySuitability = "Good" | "Caution" | "Avoid";

export interface WeatherHourlySlot {
  timeIso: string;
  hourOffset: number;
  temp: number;
  humidity: number;
  dewPoint: number;
  rainProb: number;
  windKmh: number;
  windGustKmh: number;
  spraySuitability: SpraySuitability;
}

export interface WeatherForecastDay {
  date: string;
  dayLabel: string;
  tempMin: number;
  tempMax: number;
  tempAvg: number;
  humidity: number;
  rainProb: number;
  rainMm?: number;
  windKmh: number;
  uvIndex?: number;
  et0Mm?: number;
  condition: string;
  icon: "sun" | "cloud" | "rain" | "storm" | "partly-cloudy";
  spraySuitability: SpraySuitability;
  irrigationSuitability: SpraySuitability;
}

export interface WeatherResponse {
  locationName: string;
  country: string;
  currentTemp: number;
  feelsLike: number;
  humidity: number;
  dewPoint?: number;
  windKmh: number;
  windGustKmh?: number;
  uvIndex?: number;
  et0Mm?: number;
  rainRiskPercent: number;
  condition: string;
  smartAlert: {
    severity: "warning" | "danger" | "info";
    title: string;
    message: string;
  };
  forecast: WeatherForecastDay[];
  hourly48h?: WeatherHourlySlot[];
  updatedAt: string;
}

export type DiseaseSeverity = "Low" | "Moderate" | "Critical";

export type ConditionType =
  | "Healthy"
  | "Fungal/Bacterial/Viral Disease"
  | "Pest Infestation"
  | "Nutrient Deficiency"
  | "Environmental/Abiotic Stress";

export interface TreatmentPlan {
  organicTreatment: string[];
  organicDetails?: {
    activeAgent?: string;
    dosagePerLiter?: string;
    dosagePerAcre?: string;
    interval?: string;
    safetyNote?: string;
  };
  chemicalTreatment: {
    steps: string[];
    caution: string;
    activeAgent?: string;
    dosagePerLiter?: string;
    dosagePerAcre?: string;
    interval?: string;
    phiWarning?: string;
  };
  preventionSteps: string[];
}

export interface DiagnosisReport {
  id: string;
  timestamp: string;
  updatedAt?: string;
  title?: string;
  language?: Language;
  imageDataUrl: string;
  thumbnailUrl?: string;
  cloudinaryPublicId?: string;
  clarityStatus?: "good" | "lowLight" | "blurry";
  affectedPart?: string;
  pinned?: boolean;
  savedToHistory?: boolean;
  savedToCloud?: boolean;
  cloudError?: string;
  isPlant: boolean;
  detectedObject?: string;
  nonPlantMessage?: string;
  cropName: string;
  conditionType: ConditionType;
  diseaseName: string;
  confidence: number;
  severity: DiseaseSeverity;
  isHealthy: boolean;
  summary: string;
  symptoms: string[];
  organicTreatment: string[];
  organicDetails?: {
    activeAgent?: string;
    dosagePerLiter?: string;
    dosagePerAcre?: string;
    interval?: string;
    safetyNote?: string;
  };
  chemicalTreatment: {
    steps: string[];
    caution: string;
    activeAgent?: string;
    dosagePerLiter?: string;
    dosagePerAcre?: string;
    interval?: string;
    phiWarning?: string;
  };
  preventionSteps: string[];
}

export type SoilType =
  | "Alluvial Loam"
  | "Clay Loam"
  | "Sandy Loam"
  | "Black Cotton"
  | "Red Laterite";

export type ActiveCropId =
  | "wheat"
  | "rice"
  | "potato"
  | "tomato"
  | "mustard"
  | "maize"
  | "tea";

export type CropStageKey =
  | "sowing"
  | "germination"
  | "vegetative"
  | "flowering"
  | "fruiting"
  | "harvest";

export interface ActiveCropState {
  cropId: ActiveCropId;
  stageKey: CropStageKey;
  sowingDate: string;
  updatedAt: string;
}

export type CropSeason = "Kharif" | "Rabi" | "Zaid";

export interface SoilAdvisorInput {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  rainfall: number;
  temperature: number;
  soilType: SoilType;
  season: CropSeason;
}

export interface CropRecommendation {
  crop: string;
  matchPercent: number;
  expectedYieldPerAcre: string;
  waterRequirement: "Low" | "Moderate" | "High";
  estimatedRoiPercent: number;
  estimatedNetProfitPerAcre: string;
  reason: string;
}

export interface FertilizerScheduleStep {
  stage: string;
  timing: string;
  fertilizer: string;
  dosage: string;
  purpose: string;
}

export interface CropAdvisorResult {
  id: string;
  timestamp: string;
  language?: Language;
  input: SoilAdvisorInput;
  soilHealthScore: number;
  summary: string;
  nutrientComparison: {
    nutrient: string;
    current: number;
    optimalMin: number;
    optimalMax: number;
    unit: string;
  }[];
  recommendations: CropRecommendation[];
  fertilizerSchedule: FertilizerScheduleStep[];
  soilAmendments: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  contextTag?: string;
}

export interface MandiPriceRecord {
  id: string;
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  arrivalDate: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
}

export interface MandiTrendPoint {
  date: string;
  minPrice: number;
  modalPrice: number;
  maxPrice: number;
  marketsCount: number;
}

export interface MandiPricesResponse {
  records: MandiPriceRecord[];
  trend7d: MandiTrendPoint[];
  total: number;
  source: "live" | "fallback";
  fallbackLevel?: "district" | "state" | "regional" | "national";
  region?: string;
  notice?: string;
  filters: {
    state: string;
    district?: string;
    commodity: string;
    market: string;
  };
  updatedAt: string;
}

export interface GlobalLocation {
  city: string;
  district?: string;
  state: string;
  lat: number;
  lon: number;
  country?: string;
  label?: string;
}

export interface GeoLocationOption {
  name: string;
  district?: string;
  state: string;
  country: string;
  lat: number;
  lon: number;
  label: string;
}

export interface FarmProfile {
  fullName: string;
  farmName: string;
  farmLocation: string;
  farmLat?: number | null;
  farmLon?: number | null;
  preferredLanguage: Language;
  acreage: number;
  primaryCrop: string;
  cropStage: string;
  soilType: SoilType;
  avatarUrl?: string | null;
  phone?: string;
  createdAt?: string;
}

export type StorageAccessType = "None" | "Farm Shed" | "Cold Storage";

export type MarketAdviceVerdict =
  | "Sell Now"
  | "Hold in Cold Storage"
  | "Split Sale (Sell 50% / Store 50%)";

export interface MarketAdviceInput {
  crop: string;
  quantityQuintals: number;
  currentPricePerQuintal: number;
  storageAccess: StorageAccessType;
}

export interface MarketAdviceResult {
  id: string;
  timestamp: string;
  language?: Language;
  input: MarketAdviceInput;
  verdict: MarketAdviceVerdict;
  confidence: number;
  headline: string;
  reasoning: {
    seasonalTrend: string;
    perishabilityRisk: string;
    weatherImpact: string;
  };
  profitComparison: {
    sellNowGross: number;
    sellNowNet: number;
    storedPeriodLabel: string;
    projectedStoredPricePerQuintal: number;
    storageCostEstimate: number;
    shrinkageLossPercent: number;
    projectedStoredNet: number;
    netDifference: number;
  };
  storageConditions: {
    temperatureC: string;
    relativeHumidityPercent: string;
    maxShelfLife: string;
    tips: string[];
  };
}

export interface ColdStorageFacility {
  id: string;
  name: string;
  category: "Cold Storage" | "Warehouse" | "Agro Hub";
  distanceKm: number;
  address: string;
  lat: number;
  lon: number;
  googleMapsUrl: string;
  googleMapsSearchUrl: string;
  openNow?: boolean | null;
  businessStatus?: string | null;
  is24Hours?: boolean;
  source?: "ola" | "overpass" | "nominatim";
}

export interface ChatSession {
  id: string;
  title: string;
  language: Language;
  messages: ChatMessage[];
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type KhataEntryType = "expense" | "sale";

export type KhataExpenseCategory =
  | "seeds"
  | "fertilizer"
  | "pesticide"
  | "irrigation"
  | "labor"
  | "machinery"
  | "transport"
  | "storage"
  | "other";

export type KhataQuantityUnit = "qtl" | "kg";

export interface FarmKhataEntry {
  id: string;
  userId?: string;
  type: KhataEntryType;
  crop: string;
  category?: KhataExpenseCategory;
  amount: number;
  quantity?: number;
  quantityUnit?: KhataQuantityUnit;
  ratePerUnit?: number;
  note?: string;
  entryDate: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt?: string;
}

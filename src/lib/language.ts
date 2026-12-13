import type {
  ConditionType,
  DiseaseSeverity,
  Language,
  MarketAdviceVerdict,
} from "./types";

export const TARGET_LANGUAGE_MAP: Record<Language, string> = {
  en: "English",
  hi: "Hindi (हिन्दी — Devanagari script)",
  bn: "Bengali (বাংলা — Bengali script)",
};

export interface ResolvedLanguage {
  code: Language;
  targetLanguage: string;
}

/**
 * Resolves either a short language code ("en", "hi", "bn") or a descriptive
 * language label (e.g., "Hindi (हिन्दी — Devanagari script)") to a canonical
 * code and full native-script prompt target. Defaults to English when missing.
 */
export function resolveLanguage(raw?: unknown): ResolvedLanguage {
  if (typeof raw !== "string" || !raw.trim()) {
    return { code: "en", targetLanguage: TARGET_LANGUAGE_MAP.en };
  }

  const normalized = raw.trim().toLowerCase();
  if (
    normalized === "hi" ||
    normalized.includes("hindi") ||
    normalized.includes("हिन्दी") ||
    normalized.includes("हिंदी") ||
    normalized.includes("devanagari")
  ) {
    return { code: "hi", targetLanguage: TARGET_LANGUAGE_MAP.hi };
  }

  if (
    normalized === "bn" ||
    normalized.includes("bengali") ||
    normalized.includes("bangla") ||
    normalized.includes("বাংলা")
  ) {
    return { code: "bn", targetLanguage: TARGET_LANGUAGE_MAP.bn };
  }

  return { code: "en", targetLanguage: TARGET_LANGUAGE_MAP.en };
}

export function getTargetLanguageLabel(language: Language): string {
  return TARGET_LANGUAGE_MAP[language] ?? TARGET_LANGUAGE_MAP.en;
}

export function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export function buildCriticalLanguageRule(
  targetLanguage: string,
  options?: {
    fields?: string;
    enumNote?: string;
  }
): string {
  const fields =
    options?.fields ||
    "diagnosis, crop name, condition, visual symptoms, organic & chemical treatments, prevention tips, and advice";
  const enumNote = options?.enumNote
    ? ` ${options.enumNote}`
    : "";

  return `CRITICAL LANGUAGE RULE: You MUST write ALL human-readable text values (${fields}) strictly in ${targetLanguage} using its native script (Devanagari for Hindi, Bengali script for Bengali — do NOT use Hinglish, Banglish, Romanized transliteration, or English sentences).${enumNote}`;
}

export const CONDITION_LABELS: Record<Language, Record<ConditionType, string>> = {
  en: {
    Healthy: "Healthy",
    "Fungal/Bacterial/Viral Disease": "Fungal/Bacterial/Viral Disease",
    "Pest Infestation": "Pest Infestation",
    "Nutrient Deficiency": "Nutrient Deficiency",
    "Environmental/Abiotic Stress": "Environmental/Abiotic Stress",
  },
  hi: {
    Healthy: "स्वस्थ",
    "Fungal/Bacterial/Viral Disease": "फफूंद/जीवाणु/विषाणु रोग",
    "Pest Infestation": "कीट प्रकोप",
    "Nutrient Deficiency": "पोषक तत्व की कमी",
    "Environmental/Abiotic Stress": "पर्यावरणीय/अजैविक तनाव",
  },
  bn: {
    Healthy: "সুস্থ",
    "Fungal/Bacterial/Viral Disease": "ছত্রাক/ব্যাকটেরিয়া/ভাইরাস রোগ",
    "Pest Infestation": "পোকামাকড়ের আক্রমণ",
    "Nutrient Deficiency": "পুষ্টির অভাব",
    "Environmental/Abiotic Stress": "পরিবেশগত চাপ",
  },
};

export const SEVERITY_LABELS: Record<Language, Record<DiseaseSeverity, string>> = {
  en: { Low: "Mild", Moderate: "Moderate", Critical: "Severe" },
  hi: { Low: "हल्का", Moderate: "मध्यम", Critical: "गंभीर" },
  bn: { Low: "মৃদু", Moderate: "মাঝারি", Critical: "গুরুতর" },
};

export const WATER_REQ_LABELS: Record<
  Language,
  Record<"Low" | "Moderate" | "High", string>
> = {
  en: { Low: "Low", Moderate: "Moderate", High: "High" },
  hi: { Low: "कम", Moderate: "मध्यम", High: "अधिक" },
  bn: { Low: "কম", Moderate: "মাঝারি", High: "বেশি" },
};

export const VERDICT_LABELS: Record<Language, Record<MarketAdviceVerdict, string>> = {
  en: {
    "Sell Now": "Sell Now",
    "Hold in Cold Storage": "Hold in Cold Storage",
    "Split Sale (Sell 50% / Store 50%)": "Split Sale (Sell 50% / Store 50%)",
  },
  hi: {
    "Sell Now": "अभी बेचें",
    "Hold in Cold Storage": "कोल्ड स्टोरेज में रखें",
    "Split Sale (Sell 50% / Store 50%)": "आधा अभी बेचें / आधा स्टोर करें",
  },
  bn: {
    "Sell Now": "এখনই বিক্রি করুন",
    "Hold in Cold Storage": "হিমঘরে সংরক্ষণ করুন",
    "Split Sale (Sell 50% / Store 50%)": "আংশিক বিক্রি (৫০% বিক্রি / ৫০% সংরক্ষণ)",
  },
};

export type VarietyGradeTag =
  | "Aromatic"
  | "Fine"
  | "Grade A"
  | "Common"
  | "Premium"
  | "Hybrid"
  | "Early"
  | "Red"
  | "Local";

export interface CropVarietySpec {
  variety: string;
  gradeTag: VarietyGradeTag;
  aliases: string[];
  benchmarkModalQtl: number;
  typicalYieldQtlPerAcre: number;
  inputCostPerAcre: number;
  shelfLifeDays?: string;
  storageNote?: {
    en: string;
    hi: string;
    bn: string;
  };
  perishabilityOverride?: "Low" | "Moderate" | "High";
}

export const CROP_VARIETY_CATALOG: Record<string, CropVarietySpec[]> = {
  "Paddy / Rice": [
    {
      variety: "Basmati",
      gradeTag: "Aromatic",
      aliases: [
        "basmati",
        "basmati 1121",
        "1121",
        "pusa basmati",
        "paddy(dhan)(basmati)",
        "बासमती",
        "বাসমতি",
      ],
      benchmarkModalQtl: 3850,
      typicalYieldQtlPerAcre: 16,
      inputCostPerAcre: 21500,
      shelfLifeDays: "180–365 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "Dry below 13% moisture; aged Basmati holds premium export demand.",
        hi: "13% से कम नमी पर सुखाएं; पुराने बासमती की प्रीमियम मांग रहती है।",
        bn: "১৩% এর নিচে আর্দ্রতায় শুকিয়ে রাখুন; পুরনো বাসমতির চাহিদা বেশি থাকে।",
      },
    },
    {
      variety: "Gobindobhog",
      gradeTag: "Aromatic",
      aliases: [
        "gobindobhog",
        "govindobhog",
        "gobindabhog",
        "गोविंदभोग",
        "গোবিন্দভোগ",
      ],
      benchmarkModalQtl: 4100,
      typicalYieldQtlPerAcre: 14,
      inputCostPerAcre: 18500,
      shelfLifeDays: "150–270 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "Aromatic GI-grade short grain; store in airtight bins to preserve aroma.",
        hi: "सुगंधित किस्म; खुशबू बचाने के लिए एयरटाइट ड्रम/बोरों में रखें।",
        bn: "সুগন্ধি চাল; সুঘ্রাণ ধরে রাখতে বায়ুরোধী পাত্রে সংরক্ষণ করুন।",
      },
    },
    {
      variety: "Miniket",
      gradeTag: "Fine",
      aliases: ["miniket", "minikit", "मिनीकेट", "মিনিকেট"],
      benchmarkModalQtl: 3150,
      typicalYieldQtlPerAcre: 19,
      inputCostPerAcre: 19500,
      shelfLifeDays: "180–300 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "Fine grain table rice with strong Bengal & Bihar retail demand.",
        hi: "बारीक दाने वाला चावल जिसकी बंगाल व बिहार में अच्छी मांग रहती है।",
        bn: "সরু চালের জন্য বাংলা ও বিহারে সারা বছর ভালো চাহিদা থাকে।",
      },
    },
    {
      variety: "Sona Masoori",
      gradeTag: "Grade A",
      aliases: [
        "sona masoori",
        "sona masuri",
        "sona masoori non basmati",
        "sona masoori non-basmati",
        "sonamasuri",
        "bpt 5204",
        "सोना मसूरी",
        "সোনা মসুরি",
      ],
      benchmarkModalQtl: 2950,
      typicalYieldQtlPerAcre: 20,
      inputCostPerAcre: 19000,
      shelfLifeDays: "180–300 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "Grade-A medium-slender grain; eligible for ₹2,461/qtl Grade-A MSP.",
        hi: "ग्रेड-A मध्यम दाने वाली किस्म; ₹2,461/क्विंटल ग्रेड-A MSP के योग्य।",
        bn: "গ্রেড-A সরু জাত; ₹২,৪৬১/কুইন্টাল গ্রেড-A MSP-এর আওতাভুক্ত।",
      },
    },
    {
      variety: "Swarna",
      gradeTag: "Grade A",
      aliases: ["swarna", "swarna masuri", "mtu 7029", "स्वर्णा", "স্বর্ণা"],
      benchmarkModalQtl: 2461,
      typicalYieldQtlPerAcre: 22,
      inputCostPerAcre: 17500,
      shelfLifeDays: "180–300 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "High-yielding eastern India staple; stores well in dry hermetic bags.",
        hi: "पूर्वी भारत की प्रमुख किस्म; सूखे बोरों में लंबे समय तक सुरक्षित रहती है।",
        bn: "পূর্ব ভারতের জনপ্রিয় ধান; শুকনো বস্তায় দীর্ঘদিন ভালো থাকে।",
      },
    },
    {
      variety: "Common",
      gradeTag: "Common",
      aliases: [
        "common",
        "common/coarse",
        "coarse",
        "dhan",
        "paddy(dhan)(common)",
        "ir-64",
        "non basmati",
        "सामान्य",
        "সাধারণ",
      ],
      benchmarkModalQtl: 2441,
      typicalYieldQtlPerAcre: 21,
      inputCostPerAcre: 16800,
      shelfLifeDays: "180–300 days",
      perishabilityOverride: "Low",
    },
  ],
  Potato: [
    {
      variety: "Jyoti",
      gradeTag: "Premium",
      aliases: ["jyoti", "kufri jyoti", "ज्योति", "জ্যোতি"],
      benchmarkModalQtl: 1540,
      typicalYieldQtlPerAcre: 90,
      inputCostPerAcre: 42000,
      shelfLifeDays: "90–150 days (cold store)",
      perishabilityOverride: "Moderate",
      storageNote: {
        en: "Top cold-storage variety in Bengal/North India; cure 10 days before loading.",
        hi: "शीतगृह के लिए उत्तम किस्म; कोल्ड स्टोर में रखने से पहले 10 दिन छाया में सुखाएं।",
        bn: "হিমঘরে রাখার সেরা জাত; তোলার পর ১০ দিন ছায়ায় শুকিয়ে রাখুন।",
      },
    },
    {
      variety: "Chandramukhi",
      gradeTag: "Fine",
      aliases: ["chandramukhi", "kufri chandramukhi", "चंद्रमुखी", "চন্দ্রমুখী"],
      benchmarkModalQtl: 1820,
      typicalYieldQtlPerAcre: 76,
      inputCostPerAcre: 41000,
      shelfLifeDays: "75–120 days (cold store)",
      perishabilityOverride: "Moderate",
      storageNote: {
        en: "Premium culinary potato; commands ₹200–₹350/qtl higher retail spread.",
        hi: "प्रीमियम खाने वाली किस्म; बाजार में सामान्य आलू से बेहतर भाव मिलता है।",
        bn: "উন্নত মানের আলু; সাধারণ আলুর চেয়ে বাজারে বেশি দর পাওয়া যায়।",
      },
    },
    {
      variety: "Pokhraj",
      gradeTag: "Early",
      aliases: ["pokhraj", "pukhraj", "kufri pukhraj", "पुखराज", "पोखराज", "পোখরাজ"],
      benchmarkModalQtl: 1320,
      typicalYieldQtlPerAcre: 95,
      inputCostPerAcre: 39000,
      shelfLifeDays: "45–90 days (cold store)",
      perishabilityOverride: "High",
      storageNote: {
        en: "Early high-water variety; prioritize early sale over long cold storage.",
        hi: "अगेती व अधिक नमी वाली किस्म; लंबे भंडारण के बजाय जल्दी बिक्री बेहतर है।",
        bn: "আগাম জাত ও জলীয় ভাগ বেশি; দীর্ঘমেয়াদী হিমঘরের বদলে দ্রুত বিক্রি ভালো।",
      },
    },
    {
      variety: "Red",
      gradeTag: "Red",
      aliases: ["red", "lal", "sinduri", "लाल", "লাল"],
      benchmarkModalQtl: 1620,
      typicalYieldQtlPerAcre: 82,
      inputCostPerAcre: 40000,
      shelfLifeDays: "90–140 days (cold store)",
      perishabilityOverride: "Moderate",
      storageNote: {
        en: "Strong demand in Bihar & North Bengal markets; good skin retention.",
        hi: "बिहार और उत्तर बंगाल में अच्छी मांग; छिलका मजबूत होने से कम नुकसान होता है।",
        bn: "বিহার ও উত্তরবঙ্গে চাহিদা বেশি; সংরক্ষণে ওজন কম নষ্ট হয়।",
      },
    },
    {
      variety: "Desi",
      gradeTag: "Local",
      aliases: ["desi", "local", "देसी", "দেশি"],
      benchmarkModalQtl: 1450,
      typicalYieldQtlPerAcre: 80,
      inputCostPerAcre: 38000,
      shelfLifeDays: "60–110 days",
      perishabilityOverride: "Moderate",
    },
  ],
  Wheat: [
    {
      variety: "Sharbati",
      gradeTag: "Premium",
      aliases: ["sharbati", "mp sharbati", "शरबती", "শরবতি"],
      benchmarkModalQtl: 2980,
      typicalYieldQtlPerAcre: 16,
      inputCostPerAcre: 16500,
      shelfLifeDays: "240–365 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "Premium amber grain fetching strong spread above ₹2,585 MSP.",
        hi: "प्रीमियम सुनहरा दाना जिसे ₹2,585 MSP से अधिक भाव मिलता है।",
        bn: "উন্নত মানের গম; ₹২,৫৮৫ MSP-এর চেয়েও বেশি দাম মেলে।",
      },
    },
    {
      variety: "Lokwan",
      gradeTag: "Fine",
      aliases: ["lokwan", "लोकवन", "লোকওয়ান"],
      benchmarkModalQtl: 2740,
      typicalYieldQtlPerAcre: 18,
      inputCostPerAcre: 16000,
      shelfLifeDays: "240–365 days",
      perishabilityOverride: "Low",
    },
    {
      variety: "Sonalika",
      gradeTag: "Grade A",
      aliases: ["sonalika", "सोनालिका", "সোনালিকা"],
      benchmarkModalQtl: 2620,
      typicalYieldQtlPerAcre: 18,
      inputCostPerAcre: 15500,
      shelfLifeDays: "210–330 days",
      perishabilityOverride: "Low",
    },
    {
      variety: "Dara",
      gradeTag: "Common",
      aliases: ["dara", "faq", "dara wheat", "mill quality", "दरा", "দারা"],
      benchmarkModalQtl: 2585,
      typicalYieldQtlPerAcre: 19,
      inputCostPerAcre: 15200,
      shelfLifeDays: "210–330 days",
      perishabilityOverride: "Low",
    },
  ],
  Mustard: [
    {
      variety: "Yellow",
      gradeTag: "Premium",
      aliases: ["yellow", "peeli", "pili", "yellow sarson", "पीली", "হলুদ"],
      benchmarkModalQtl: 6550,
      typicalYieldQtlPerAcre: 8,
      inputCostPerAcre: 13500,
      shelfLifeDays: "180–365 days",
      perishabilityOverride: "Low",
      storageNote: {
        en: "Higher oil-content specialty; dry below 8% moisture before bagging.",
        hi: "उच्च तेल वाली किस्म; भंडारण से पहले 8% से कम नमी तक सुखाएं।",
        bn: "তেলের পরিমাণ বেশি; সংরক্ষণের আগে ৮% এর নিচে আর্দ্রতায় শুকান।",
      },
    },
    {
      variety: "Black",
      gradeTag: "Common",
      aliases: ["black", "kali", "mustard black", "काली", "কালো"],
      benchmarkModalQtl: 6200,
      typicalYieldQtlPerAcre: 9,
      inputCostPerAcre: 13000,
      shelfLifeDays: "180–365 days",
      perishabilityOverride: "Low",
    },
    {
      variety: "Rai",
      gradeTag: "Grade A",
      aliases: ["rai", "raya", "toria", "राई", "রাই"],
      benchmarkModalQtl: 6320,
      typicalYieldQtlPerAcre: 9,
      inputCostPerAcre: 13200,
      shelfLifeDays: "180–330 days",
      perishabilityOverride: "Low",
    },
  ],
  Onion: [
    {
      variety: "Nasik",
      gradeTag: "Premium",
      aliases: ["nasik", "nashik", "n-53", "नासिक", "নাসিক"],
      benchmarkModalQtl: 2680,
      typicalYieldQtlPerAcre: 75,
      inputCostPerAcre: 34000,
      shelfLifeDays: "90–150 days (ventilated shed)",
      perishabilityOverride: "Moderate",
      storageNote: {
        en: "Store in raised bamboo-mesh chawls with cross ventilation; never cold store.",
        hi: "हवादार बांस की मचान (चॉल) में रखें; प्याज को कोल्ड स्टोर में न रखें।",
        bn: "বাতাস চলাচলযুক্ত বাঁশের মাচায় রাখুন; পেঁয়াজ হিমঘরে রাখবেন না।",
      },
    },
    {
      variety: "Red",
      gradeTag: "Red",
      aliases: ["red", "lal", "garwa", "onion red", "लाल", "লাল"],
      benchmarkModalQtl: 2450,
      typicalYieldQtlPerAcre: 78,
      inputCostPerAcre: 33000,
      shelfLifeDays: "45–90 days",
      perishabilityOverride: "Moderate",
    },
    {
      variety: "White",
      gradeTag: "Fine",
      aliases: ["white", "safed", "सफेद", "সাদা"],
      benchmarkModalQtl: 2800,
      typicalYieldQtlPerAcre: 70,
      inputCostPerAcre: 34500,
      shelfLifeDays: "30–60 days",
      perishabilityOverride: "High",
    },
    {
      variety: "Local",
      gradeTag: "Local",
      aliases: ["local", "sukhsagar", "देसी", "দেশি"],
      benchmarkModalQtl: 2350,
      typicalYieldQtlPerAcre: 72,
      inputCostPerAcre: 31500,
      shelfLifeDays: "60–120 days",
      perishabilityOverride: "Moderate",
    },
  ],
  Tomato: [
    {
      variety: "Hybrid",
      gradeTag: "Hybrid",
      aliases: ["hybrid", "tomato hybrid", "हाइब्रिड", "হাইব্রিড"],
      benchmarkModalQtl: 2050,
      typicalYieldQtlPerAcre: 95,
      inputCostPerAcre: 38000,
      shelfLifeDays: "5–10 days",
      perishabilityOverride: "High",
      storageNote: {
        en: "Firmer skin tolerates 200–400 km regional transit in vented plastic crates.",
        hi: "मजबूत छिलके के कारण हवादार क्रेट में दूर की मंडियों तक भेजना आसान है।",
        bn: "শক্ত খোসার কারণে প্লাস্টিক ক্রেটে দূরের বাজারে পাঠানো সহজ।",
      },
    },
    {
      variety: "Desi",
      gradeTag: "Local",
      aliases: ["desi", "local", "paka", "देसी", "দেশি"],
      benchmarkModalQtl: 1850,
      typicalYieldQtlPerAcre: 80,
      inputCostPerAcre: 34000,
      shelfLifeDays: "2–5 days",
      perishabilityOverride: "High",
      storageNote: {
        en: "Juicy & soft; sell within 24–48 hours at the nearest high-demand mandi.",
        hi: "रसीली किस्म जल्दी खराब होती है; 24–48 घंटे में नजदीकी मंडी में बेचें।",
        bn: "দ্রুত পচনশীল; ২৪–৪৮ ঘণ্টার মধ্যে নিকটবর্তী বাজারে বিক্রি করুন।",
      },
    },
  ],
  Banana: [
    {
      variety: "Robusta",
      gradeTag: "Grade A",
      aliases: ["robusta", "cavendish", "singapuri"],
      benchmarkModalQtl: 2350,
      typicalYieldQtlPerAcre: 140,
      inputCostPerAcre: 52000,
    },
    {
      variety: "Champa",
      gradeTag: "Local",
      aliases: ["champa", "martaman", "karpura"],
      benchmarkModalQtl: 2600,
      typicalYieldQtlPerAcre: 115,
      inputCostPerAcre: 48000,
    },
    {
      variety: "Green",
      gradeTag: "Common",
      aliases: ["green", "kancha", "kachcha", "banana - green"],
      benchmarkModalQtl: 2100,
      typicalYieldQtlPerAcre: 125,
      inputCostPerAcre: 46000,
    },
  ],
  Mango: [
    {
      variety: "Himsagar",
      gradeTag: "Premium",
      aliases: ["himsagar", "khirsapati"],
      benchmarkModalQtl: 6200,
      typicalYieldQtlPerAcre: 45,
      inputCostPerAcre: 28000,
    },
    {
      variety: "Langra",
      gradeTag: "Fine",
      aliases: ["langra", "malda"],
      benchmarkModalQtl: 5400,
      typicalYieldQtlPerAcre: 48,
      inputCostPerAcre: 27000,
    },
    {
      variety: "Alphonso",
      gradeTag: "Premium",
      aliases: ["alphonso", "hapus"],
      benchmarkModalQtl: 8500,
      typicalYieldQtlPerAcre: 36,
      inputCostPerAcre: 32000,
    },
    {
      variety: "Dasheri",
      gradeTag: "Fine",
      aliases: ["dasheri", "dussehri"],
      benchmarkModalQtl: 5200,
      typicalYieldQtlPerAcre: 46,
      inputCostPerAcre: 26500,
    },
  ],
  Maize: [
    {
      variety: "Hybrid",
      gradeTag: "Hybrid",
      aliases: ["hybrid", "hybrid/improved"],
      benchmarkModalQtl: 2450,
      typicalYieldQtlPerAcre: 26,
      inputCostPerAcre: 16500,
    },
    {
      variety: "Yellow",
      gradeTag: "Common",
      aliases: ["yellow", "peela"],
      benchmarkModalQtl: 2410,
      typicalYieldQtlPerAcre: 22,
      inputCostPerAcre: 15000,
    },
    {
      variety: "White",
      gradeTag: "Fine",
      aliases: ["white", "safed"],
      benchmarkModalQtl: 2520,
      typicalYieldQtlPerAcre: 21,
      inputCostPerAcre: 15500,
    },
  ],
  Tea: [
    {
      variety: "CTC",
      gradeTag: "Common",
      aliases: ["ctc", "assam", "dooars"],
      benchmarkModalQtl: 16500,
      typicalYieldQtlPerAcre: 12,
      inputCostPerAcre: 45000,
    },
    {
      variety: "Orthodox",
      gradeTag: "Premium",
      aliases: ["orthodox", "darjeeling", "first flush"],
      benchmarkModalQtl: 24500,
      typicalYieldQtlPerAcre: 8,
      inputCostPerAcre: 52000,
    },
  ],
  Jute: [
    {
      variety: "Tossa (TD-5)",
      gradeTag: "Grade A",
      aliases: ["tossa", "td-5", "td5", "td-3"],
      benchmarkModalQtl: 5450,
      typicalYieldQtlPerAcre: 14,
      inputCostPerAcre: 22000,
    },
    {
      variety: "White (W-4)",
      gradeTag: "Common",
      aliases: ["white", "w-4", "w4"],
      benchmarkModalQtl: 5250,
      typicalYieldQtlPerAcre: 13,
      inputCostPerAcre: 21000,
    },
  ],
  "Masur Dal": [
    {
      variety: "Small Red",
      gradeTag: "Fine",
      aliases: ["small", "red", "deshi", "masur"],
      benchmarkModalQtl: 7150,
      typicalYieldQtlPerAcre: 7,
      inputCostPerAcre: 14000,
    },
    {
      variety: "Bold",
      gradeTag: "Common",
      aliases: ["bold", "mota", "whole"],
      benchmarkModalQtl: 7000,
      typicalYieldQtlPerAcre: 7.5,
      inputCostPerAcre: 14200,
    },
  ],
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normalizes messy AGMARKNET variety labels (e.g. "Sona Masoori Non Basmati" -> "Sona Masoori")
 * so duplicate chips never appear while preserving canonical names.
 */
export function normalizeVarietyName(
  rawVariety: string,
  canonicalCrop?: string
): string {
  const clean = (rawVariety || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();

  // Strip common redundant AGMARKNET suffixes
  const strippedNoise = lower
    .replace(/\bnon[- ]?basmati\b/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const pools =
    canonicalCrop && CROP_VARIETY_CATALOG[canonicalCrop]
      ? [CROP_VARIETY_CATALOG[canonicalCrop]]
      : Object.values(CROP_VARIETY_CATALOG);

  for (const specs of pools) {
    for (const spec of specs) {
      if (
        spec.variety.toLowerCase() === lower ||
        spec.variety.toLowerCase() === strippedNoise ||
        spec.aliases.some(
          (a) =>
            lower === a ||
            strippedNoise === a ||
            lower.includes(a) ||
            (strippedNoise.length >= 3 && strippedNoise.includes(a))
        )
      ) {
        return spec.variety;
      }
    }
  }

  // Fallback Title Case with redundant Non Basmati stripped
  const base = clean
    .replace(/\bnon[- ]?basmati\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return base || clean;
}

export function getCuratedVarieties(canonicalCrop: string): string[] {
  const specs = CROP_VARIETY_CATALOG[canonicalCrop];
  if (!specs) return [];
  return specs.map((s) => s.variety);
}

export function getVarietySpec(
  canonicalCrop: string,
  variety?: string | null
): CropVarietySpec | null {
  if (!variety) return null;
  const specs = CROP_VARIETY_CATALOG[canonicalCrop];
  if (!specs) return null;
  const normalized = normalizeVarietyName(variety, canonicalCrop).toLowerCase();
  return (
    specs.find(
      (s) =>
        s.variety.toLowerCase() === normalized ||
        s.aliases.some((a) => a === normalized || normalized.includes(a))
    ) ?? null
  );
}

export function extractVarietyFromText(
  rawText: string,
  cropHint?: string
): {
  variety: string | null;
  inferredCrop: string | null;
  strippedText: string;
} {
  const text = rawText.trim();
  if (!text) {
    return { variety: null, inferredCrop: null, strippedText: "" };
  }

  const cropsToScan =
    cropHint && CROP_VARIETY_CATALOG[cropHint]
      ? [[cropHint, CROP_VARIETY_CATALOG[cropHint]] as const]
      : Object.entries(CROP_VARIETY_CATALOG);

  let bestMatch: {
    variety: string;
    crop: string;
    alias: string;
    len: number;
  } | null = null;

  const lower = text.toLowerCase();
  for (const [cropName, specs] of cropsToScan) {
    for (const spec of specs) {
      const candidates = [spec.variety.toLowerCase(), ...spec.aliases];
      for (const alias of candidates) {
        if (alias.length < 2) continue;
        const isAscii = /^[a-z0-9\s-]+$/i.test(alias);
        const matched = isAscii
          ? new RegExp(`(?:^|\\b)${escapeRegExp(alias)}(?:\\b|$)`, "i").test(lower)
          : lower.includes(alias);
        if (matched && (!bestMatch || alias.length > bestMatch.len)) {
          bestMatch = {
            variety: spec.variety,
            crop: cropName,
            alias,
            len: alias.length,
          };
        }
      }
    }
  }

  if (!bestMatch) {
    return { variety: null, inferredCrop: null, strippedText: text };
  }

  const stripRegex = new RegExp(
    `(?:^|\\s)${escapeRegExp(bestMatch.alias)}(?=\\s|$)`,
    "ig"
  );
  const stripped = text.replace(stripRegex, " ").replace(/\s+/g, " ").trim();

  return {
    variety: bestMatch.variety,
    inferredCrop: bestMatch.crop,
    strippedText: stripped || text,
  };
}

/**
 * Merges live AGMARKNET varieties with curated varieties cleanly,
 * normalizing and deduplicating aliases like "Sona Masoori Non Basmati" -> "Sona Masoori".
 */
export function mergeVarieties(
  canonicalCrop: string,
  liveVarieties: string[]
): string[] {
  const seen = new Map<string, string>();
  const add = (raw?: string | null) => {
    const normalized = normalizeVarietyName(raw || "", canonicalCrop);
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (key === "other" || key === "standard" || key === "faq") return;
    if (!seen.has(key)) {
      seen.set(key, normalized);
    }
  };

  for (const v of liveVarieties) add(v);
  for (const v of getCuratedVarieties(canonicalCrop)) add(v);

  return Array.from(seen.values());
}

/**
 * Flexible matcher comparing an AGMARKNET record's raw variety string against the user's selected variety.
 */
export function matchesVariety(
  recordVariety: string | undefined | null,
  selectedVariety: string | undefined | null,
  canonicalCrop?: string
): boolean {
  if (!selectedVariety || selectedVariety.toLowerCase() === "all") return true;
  const rawRec = (recordVariety || "").trim().toLowerCase();
  if (!rawRec) return false;

  const normRec = normalizeVarietyName(rawRec, canonicalCrop).toLowerCase();
  const normSel = normalizeVarietyName(selectedVariety, canonicalCrop).toLowerCase();
  const rawSel = selectedVariety.trim().toLowerCase();

  if (
    normRec === normSel ||
    rawRec === rawSel ||
    rawRec.includes(rawSel) ||
    rawSel.includes(rawRec) ||
    normRec.includes(normSel)
  ) {
    return true;
  }

  for (const specs of Object.values(CROP_VARIETY_CATALOG)) {
    const spec = specs.find(
      (s) =>
        s.variety.toLowerCase() === normSel ||
        s.aliases.some((a) => a === normSel || a === rawSel)
    );
    if (spec) {
      return spec.aliases.some((a) => rawRec.includes(a) || normRec.includes(a));
    }
  }
  return false;
}

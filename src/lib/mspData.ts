export interface MspEntry {
  cropLabel: string;
  keywords: string[];
  mspPerQtl: number;
  gradeAPerQtl?: number;
  rms2027Qtl?: number;
  seasonLabel: string;
}

/**
 * Non-MSP horticultural vegetables, fruits & plantation crops —
 * never show a Government MSP badge for these commodities.
 */
const NON_MSP_PRODUCE_RE =
  /\b(potato|aloo|onion|pyaj|tomato|tamatar|pumpkin|kaddu|bitter\s*gourd|karela|brinjal|eggplant|baingan|begun|banana|kela|kola|mango|aam|ginger|adrak|chilli|chili|mirch|cauliflower|cabbage|garlic|tea|chai)\b/i;

/**
 * Official Government of India MSP Rates (Kharif 2026–27 & RMS 2026–27 / 2027–28).
 */
export const INDIA_MSP_BENCHMARKS: MspEntry[] = [
  {
    cropLabel: "Paddy (Common)",
    keywords: ["paddy", "rice", "dhan", "chawal", "common", "coarse"],
    mspPerQtl: 2441,
    gradeAPerQtl: 2461,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Wheat",
    keywords: [
      "wheat",
      "gehu",
      "gehun",
      "kanak",
      "sharbati",
      "lokwan",
      "sonalika",
      "dara",
    ],
    mspPerQtl: 2585,
    rms2027Qtl: 2610,
    seasonLabel: "RMS 2026–27 (2027–28: ₹2,610)",
  },
  {
    cropLabel: "Rapeseed & Mustard",
    keywords: ["mustard", "sarson", "rapeseed", "rai", "raya"],
    mspPerQtl: 6200,
    rms2027Qtl: 6613,
    seasonLabel: "RMS 2026–27 (2027–28: ₹6,613)",
  },
  {
    cropLabel: "Maize",
    keywords: ["maize", "corn", "makka", "bhutta"],
    mspPerQtl: 2410,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Lentil (Masur)",
    keywords: ["masur", "lentil", "masoor"],
    mspPerQtl: 7000,
    rms2027Qtl: 7390,
    seasonLabel: "RMS 2026–27 (2027–28: ₹7,390)",
  },
  {
    cropLabel: "Moong",
    keywords: ["moong", "mung", "green gram"],
    mspPerQtl: 8780,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Urad",
    keywords: ["urad", "black gram"],
    mspPerQtl: 8200,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Tur / Arhar",
    keywords: ["tur", "arhar", "pigeon pea"],
    mspPerQtl: 8450,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Gram (Chana)",
    keywords: ["gram", "chana", "chickpea", "bengal gram"],
    mspPerQtl: 5875,
    rms2027Qtl: 5958,
    seasonLabel: "RMS 2026–27 (2027–28: ₹5,958)",
  },
  {
    cropLabel: "Barley",
    keywords: ["barley", "jau"],
    mspPerQtl: 2150,
    rms2027Qtl: 2286,
    seasonLabel: "RMS 2026–27 (2027–28: ₹2,286)",
  },
  {
    cropLabel: "Groundnut",
    keywords: ["groundnut", "peanut", "moongphali"],
    mspPerQtl: 7517,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Soybean (Yellow)",
    keywords: ["soybean", "soya", "soyabean"],
    mspPerQtl: 5708,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Sunflower Seed",
    keywords: ["sunflower", "surajmukhi"],
    mspPerQtl: 8343,
    seasonLabel: "Kharif 2026–27",
  },
  {
    cropLabel: "Raw Jute (TD-3)",
    keywords: ["jute", "pat", "tossa", "mesta"],
    mspPerQtl: 5650,
    seasonLabel: "2026–27",
  },
];

export interface MspBenchmarkResult {
  cropLabel: string;
  mspPerQtl: number;
  mspPerKg: number;
  rms2027Qtl?: number;
  seasonLabel: string;
  diffPerQtl?: number;
  diffPerKg?: number;
  isAboveOrEqual?: boolean;
}

export function lookupMspBenchmark(
  cropName: string,
  opts?: { variety?: string | null; marketModalPerQtl?: number | null }
): MspBenchmarkResult | null {
  const lower = cropName.trim().toLowerCase();
  if (!lower || NON_MSP_PRODUCE_RE.test(lower)) return null;

  const entry = INDIA_MSP_BENCHMARKS.find((item) =>
    item.keywords.some((kw) => lower.includes(kw))
  );
  if (!entry) return null;

  const isGradeA =
    Boolean(entry.gradeAPerQtl) &&
    Boolean(opts?.variety) &&
    /(basmati|miniket|gobindobhog|sona\s*masoori|sona|swarna|grade\s*a|fine)/i.test(
      opts?.variety || ""
    );

  const mspPerQtl = isGradeA ? entry.gradeAPerQtl! : entry.mspPerQtl;
  const mspPerKg = Number((mspPerQtl / 100).toFixed(2));

  let diffPerQtl: number | undefined;
  let diffPerKg: number | undefined;
  let isAboveOrEqual: boolean | undefined;

  if (
    typeof opts?.marketModalPerQtl === "number" &&
    Number.isFinite(opts.marketModalPerQtl) &&
    opts.marketModalPerQtl > 0
  ) {
    diffPerQtl = Math.round(opts.marketModalPerQtl - mspPerQtl);
    diffPerKg = Number((diffPerQtl / 100).toFixed(2));
    isAboveOrEqual = diffPerQtl >= 0;
  }

  return {
    cropLabel: isGradeA ? "Paddy (Grade A)" : entry.cropLabel,
    mspPerQtl,
    mspPerKg,
    rms2027Qtl: entry.rms2027Qtl,
    seasonLabel: entry.seasonLabel,
    diffPerQtl,
    diffPerKg,
    isAboveOrEqual,
  };
}

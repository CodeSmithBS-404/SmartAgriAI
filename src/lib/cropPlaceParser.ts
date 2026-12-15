import { extractVarietyFromText } from "@/lib/cropVarieties";

export interface CropAliasEntry {
  canonical: string;
  agmarknetAliases: string[];
  keywords: string[];
}

export const CROP_ALIAS_TABLE: CropAliasEntry[] = [
  {
    canonical: "Potato",
    agmarknetAliases: ["Potato"],
    keywords: ["potato", "potatoes", "aloo", "alu", "आलू", "আলু"],
  },
  {
    canonical: "Paddy / Rice",
    agmarknetAliases: [
      "Rice",
      "Paddy(Dhan)(Common)",
      "Paddy(Dhan)(Basmati)",
      "Paddy",
    ],
    keywords: [
      "rice / paddy",
      "paddy / rice",
      "paddy",
      "rice",
      "dhan",
      "chawal",
      "basmati",
      "swarna",
      "miniket",
      "gobindobhog",
      "sona masoori",
      "धान",
      "चावल",
      "ধান",
      "চাল",
    ],
  },
  {
    canonical: "Wheat",
    agmarknetAliases: ["Wheat"],
    keywords: ["wheat", "gehu", "gehun", "kanak", "गेहूं", "गेहूँ", "গম"],
  },
  {
    canonical: "Tomato",
    agmarknetAliases: ["Tomato"],
    keywords: ["tomato", "tomatoes", "tamatar", "टमाटर", "টমেটো"],
  },
  {
    canonical: "Onion",
    agmarknetAliases: ["Onion"],
    keywords: ["onion", "onions", "pyaj", "pyaz", "प्याज", "प्याज़", "পেঁয়াজ"],
  },
  {
    canonical: "Mustard",
    agmarknetAliases: ["Mustard"],
    keywords: ["mustard", "sarson", "rapeseed", "सरसों", "সরিষা"],
  },
  {
    canonical: "Maize",
    agmarknetAliases: ["Maize"],
    keywords: ["maize", "corn", "makka", "bhutta", "मक्का", "ভুট্টা"],
  },
  {
    canonical: "Bitter Gourd",
    agmarknetAliases: ["Bitter gourd"],
    keywords: ["bitter gourd", "karela", "करेला", "করলা"],
  },
  {
    canonical: "Brinjal",
    agmarknetAliases: ["Brinjal"],
    keywords: ["brinjal", "eggplant", "baingan", "begun", "बैंगन", "বেগুন"],
  },
  {
    canonical: "Pumpkin",
    agmarknetAliases: ["Pumpkin"],
    keywords: ["pumpkin", "kaddu", "कद्दू", "কুমড়ো"],
  },
  {
    canonical: "Green Chilli",
    agmarknetAliases: ["Green Chilli", "Chilli Red", "Dry Chillies"],
    keywords: ["chilli", "chili", "mirch", "morich", "मिर्च", "মরিচ"],
  },
  {
    canonical: "Ginger",
    agmarknetAliases: ["Ginger(Green)", "Ginger(Dry)"],
    keywords: ["ginger", "adrak", "ada", "अदरक", "আদা"],
  },
  {
    canonical: "Garlic",
    agmarknetAliases: ["Garlic"],
    keywords: ["garlic", "lahsun", "rosun", "लहसुन", "রসুন"],
  },
  {
    canonical: "Cauliflower",
    agmarknetAliases: ["Cauliflower"],
    keywords: ["cauliflower", "gobhi", "phoolgobhi", "फूलगोभी", "ফুলকপি"],
  },
  {
    canonical: "Cabbage",
    agmarknetAliases: ["Cabbage"],
    keywords: ["cabbage", "pattagobhi", "bandhgobhi", "पत्तागोभी", "বাঁধাকপি"],
  },
  {
    canonical: "Banana",
    agmarknetAliases: ["Banana", "Banana - Green"],
    keywords: ["banana", "kela", "kola", "केला", "কলা"],
  },
  {
    canonical: "Mango",
    agmarknetAliases: ["Mango"],
    keywords: ["mango", "aam", "आम", "আম"],
  },
  {
    canonical: "Jute",
    agmarknetAliases: ["Jute"],
    keywords: ["jute", "pat", "जूट", "পাট"],
  },
  {
    canonical: "Masur Dal",
    agmarknetAliases: [
      "Lentil (Masur)(Whole)",
      "Lentil(Masur)(Whole)",
      "Masur Dal",
    ],
    keywords: ["masur", "masur dal", "lentil", "dal", "मसूर", "মসুর"],
  },
  {
    canonical: "Tea",
    agmarknetAliases: ["Tea"],
    keywords: ["tea", "chai", "चाय", "চা"],
  },
];

export interface ParsedCropPlaceQuery {
  crop: string;
  variety?: string;
  agmarknetAliases: string[];
  place: string;
  isCropPlaceQuery: boolean;
}

const NOISE_WORDS_RE =
  /\b(what is|tell me|check|show|current|live|today|mandi|market|rate|rates|price|prices|bhav|dam|apmc|per kg|per quintal|qtl|kg)\b/gi;

const MULTILINGUAL_NOISE_RE =
  /(आज का|आज|मंडी भाव|मंडी दर|बाजार भाव|भाव क्या है|भाव|दाम|रेट|আজকের|মান্ডি দর|বাজার দর|দাম কত|দাম|দর)/g;

function cleanFragment(raw: string): string {
  return raw
    .replace(NOISE_WORDS_RE, " ")
    .replace(MULTILINGUAL_NOISE_RE, " ")
    .replace(/[?.,!|।]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function resolveCropAliases(cropRaw: string): {
  canonical: string;
  agmarknetAliases: string[];
  variety?: string;
} {
  const { variety, inferredCrop, strippedText } = extractVarietyFromText(cropRaw);
  const candidate = (strippedText || cropRaw).trim();
  const lower = candidate.toLowerCase();

  for (const entry of CROP_ALIAS_TABLE) {
    if (
      entry.canonical.toLowerCase() === lower ||
      entry.keywords.some((kw) => kw === lower || lower.includes(kw))
    ) {
      return {
        canonical: entry.canonical,
        agmarknetAliases: entry.agmarknetAliases,
        variety: variety ?? undefined,
      };
    }
  }

  // If the user typed only a variety name (e.g., "Gobindobhog" or "Chandramukhi")
  if (inferredCrop) {
    const matched = CROP_ALIAS_TABLE.find((e) => e.canonical === inferredCrop);
    if (matched) {
      return {
        canonical: matched.canonical,
        agmarknetAliases: matched.agmarknetAliases,
        variety: variety ?? undefined,
      };
    }
  }

  const titled = candidate
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
  return {
    canonical: titled,
    agmarknetAliases: [titled],
    variety: variety ?? undefined,
  };
}

export function parseCropPlaceQuery(
  rawInput: string
): ParsedCropPlaceQuery | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Pattern 1: Explicit separator ("Basmati rice from Siliguri", "Jyoti potato from panjipara")
  const connectorMatch = trimmed.match(
    /^(.+?)\s+(?:from|in|at|near|of|around|·|-|,|से|में|पर|के पास|ते|থেকে|এর|কাছে)\s+(.+)$/i
  );
  if (connectorMatch) {
    const leftClean = cleanFragment(connectorMatch[1]);
    const rightClean = cleanFragment(connectorMatch[2]);
    if (leftClean && rightClean) {
      // Check if right side is actually the crop (e.g. "Panjipara me alu")
      const leftMatched =
        CROP_ALIAS_TABLE.some((e) =>
          e.keywords.some((k) => leftClean.toLowerCase().includes(k))
        ) || Boolean(extractVarietyFromText(leftClean).variety);
      const rightMatched =
        CROP_ALIAS_TABLE.some((e) =>
          e.keywords.some((k) => rightClean.toLowerCase().includes(k))
        ) || Boolean(extractVarietyFromText(rightClean).variety);

      if (!leftMatched && rightMatched) {
        const resolved = resolveCropAliases(rightClean);
        return {
          crop: resolved.canonical,
          variety: resolved.variety,
          agmarknetAliases: resolved.agmarknetAliases,
          place: leftClean,
          isCropPlaceQuery: true,
        };
      }

      const resolved = resolveCropAliases(leftClean);
      return {
        crop: resolved.canonical,
        variety: resolved.variety,
        agmarknetAliases: resolved.agmarknetAliases,
        place: rightClean,
        isCropPlaceQuery: true,
      };
    }
  }

  // Pattern 2: Implicit two-part phrase containing a known crop or variety keyword
  const cleaned = cleanFragment(trimmed);
  if (!cleaned) return null;

  const { variety: extractedVar, strippedText } = extractVarietyFromText(cleaned);
  const searchBasis = strippedText || cleaned;
  const lowerBasis = searchBasis.toLowerCase();

  for (const entry of CROP_ALIAS_TABLE) {
    const sortedKws = [...entry.keywords].sort((a, b) => b.length - a.length);
    for (const kw of sortedKws) {
      const idx = lowerBasis.indexOf(kw);
      if (idx === -1) continue;
      const before = searchBasis.slice(0, idx).trim();
      const after = searchBasis.slice(idx + kw.length).trim();
      const remainder = `${before} ${after}`
        .replace(/^(from|in|at|near|of|से|में|ते|থেকে)\s+/i, "")
        .trim();
      if (remainder.length >= 2) {
        return {
          crop: entry.canonical,
          variety: extractedVar ?? undefined,
          agmarknetAliases: entry.agmarknetAliases,
          place: remainder,
          isCropPlaceQuery: true,
        };
      }
    }
  }

  return null;
}

export function isRateIntentMessage(message: string): boolean {
  return /\b(rate|rates|price|prices|mandi|apmc|sell|bhav|dam|cost|market|compare)\b|भाव|दाम|रेट|मंडी|दर|तुलना|দাম|দর|মান্ডি|বাজার|তুলনা/i.test(
    message
  );
}

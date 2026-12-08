export type IndianRegion =
  | "North"
  | "East"
  | "West"
  | "South"
  | "Central"
  | "Northeast"
  | "All India";

// All 28 States + 8 Union Territories of India (36 total), sorted alphabetically
export const ALL_INDIA_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const INDIA_STATE_REGION: Record<string, IndianRegion> = {
  "Andaman and Nicobar Islands": "East",
  "Andhra Pradesh": "South",
  "Arunachal Pradesh": "Northeast",
  Assam: "Northeast",
  Bihar: "East",
  Chandigarh: "North",
  Chhattisgarh: "Central",
  "Dadra and Nagar Haveli and Daman and Diu": "West",
  Delhi: "North",
  Goa: "West",
  Gujarat: "West",
  Haryana: "North",
  "Himachal Pradesh": "North",
  "Jammu and Kashmir": "North",
  Jharkhand: "East",
  Karnataka: "South",
  Kerala: "South",
  Ladakh: "North",
  Lakshadweep: "South",
  "Madhya Pradesh": "Central",
  Maharashtra: "West",
  Manipur: "Northeast",
  Meghalaya: "Northeast",
  Mizoram: "Northeast",
  Nagaland: "Northeast",
  Odisha: "East",
  Puducherry: "South",
  Punjab: "North",
  Rajasthan: "North",
  Sikkim: "Northeast",
  "Tamil Nadu": "South",
  Telangana: "South",
  Tripura: "Northeast",
  "Uttar Pradesh": "North",
  Uttarakhand: "North",
  "West Bengal": "East",
};

const STATE_ALIASES: Record<string, string> = {
  "nct of delhi": "Delhi",
  "national capital territory of delhi": "Delhi",
  "new delhi": "Delhi",
  delhi: "Delhi",
  orissa: "Odisha",
  odisha: "Odisha",
  "jammu & kashmir": "Jammu and Kashmir",
  "jammu and kashmir": "Jammu and Kashmir",
  "j&k": "Jammu and Kashmir",
  "j & k": "Jammu and Kashmir",
  pondicherry: "Puducherry",
  puducherry: "Puducherry",
  uttaranchal: "Uttarakhand",
  uttrakhand: "Uttarakhand",
  uttarakhand: "Uttarakhand",
  chattisgarh: "Chhattisgarh",
  chhattisgarh: "Chhattisgarh",
  "andaman & nicobar": "Andaman and Nicobar Islands",
  "andaman & nicobar islands": "Andaman and Nicobar Islands",
  "andaman and nicobar": "Andaman and Nicobar Islands",
  "andaman and nicobar islands": "Andaman and Nicobar Islands",
  "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
  "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
  "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
  "dadra & nagar haveli and daman & diu":
    "Dadra and Nagar Haveli and Daman and Diu",
  "dadra and nagar haveli and daman and diu":
    "Dadra and Nagar Haveli and Daman and Diu",
  telengana: "Telangana",
  telangana: "Telangana",
  tamilnadu: "Tamil Nadu",
  "tamil nadu": "Tamil Nadu",
  "all india": "",
  india: "",
};

const CANONICAL_STATE_LOOKUP = new Map<string, string>(
  ALL_INDIA_STATES_AND_UTS.map((s) => [s.toLowerCase(), s])
);

/**
 * Normalizes geocoder / user state strings into our canonical AGMARKNET-compatible
 * state/UT names (e.g. "NCT of Delhi" -> "Delhi", "Orissa" -> "Odisha").
 */
export function normalizeIndianStateName(rawState?: string | null): string {
  const cleaned = (rawState || "")
    .trim()
    .replace(/\s+/g, " ");
  if (!cleaned) return "";

  const lower = cleaned.toLowerCase();
  if (lower in STATE_ALIASES) {
    return STATE_ALIASES[lower];
  }

  const exactCanonical = CANONICAL_STATE_LOOKUP.get(lower);
  if (exactCanonical) {
    return exactCanonical;
  }

  for (const [alias, canonical] of Object.entries(STATE_ALIASES)) {
    if (canonical && lower.includes(alias)) {
      return canonical;
    }
  }

  for (const canonical of ALL_INDIA_STATES_AND_UTS) {
    if (lower.includes(canonical.toLowerCase())) {
      return canonical;
    }
  }

  return cleaned;
}

/**
 * Returns query candidates for AGMARKNET (`api.data.gov.in`) where some datasets
 * still index legacy state spellings (e.g. "NCT of Delhi", "Uttrakhand").
 */
export function getAgmarknetStateQueryCandidates(
  rawState?: string | null
): string[] {
  const canonical = normalizeIndianStateName(rawState);
  if (!canonical) return [];

  const aliasMap: Record<string, string[]> = {
    Delhi: ["Delhi", "NCT of Delhi"],
    Odisha: ["Odisha", "Orissa"],
    "Jammu and Kashmir": ["Jammu and Kashmir", "Jammu & Kashmir"],
    Puducherry: ["Puducherry", "Pondicherry"],
    Uttarakhand: ["Uttarakhand", "Uttrakhand"],
    Chhattisgarh: ["Chhattisgarh", "Chattisgarh"],
    "Andaman and Nicobar Islands": [
      "Andaman and Nicobar Islands",
      "Andaman and Nicobar",
    ],
  };

  return aliasMap[canonical] ?? [canonical];
}

export function getRegionForIndianState(rawState?: string | null): IndianRegion {
  const canonical = normalizeIndianStateName(rawState);
  if (!canonical) return "All India";
  return INDIA_STATE_REGION[canonical] ?? "All India";
}

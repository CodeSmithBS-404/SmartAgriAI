import { CROP_VARIETY_CATALOG } from "@/lib/cropVarieties";
import { rankFuzzyItems } from "@/lib/dsa/fuzzySearch";
import { normalizeIndianStateName } from "@/lib/india-states";
import { lookupMspBenchmark } from "@/lib/mspData";

export interface LocationCatalogEntry {
  name: string;
  district?: string;
  state: string;
  aliases?: string[];
  isMandi?: boolean;
}

export interface SearchSuggestionItem {
  id: string;
  value: string;
  label: string;
  subtitle?: string;
  badge?: string;
  state?: string;
  kind: "location" | "crop" | "category";
}

export const INDIA_FARM_LOCATIONS: LocationCatalogEntry[] = [
  // West Bengal
  { name: "Siliguri", district: "Darjeeling", state: "West Bengal", isMandi: true, aliases: ["matigara", "naxalbari"] },
  { name: "Panjipara", district: "Uttar Dinajpur", state: "West Bengal", isMandi: true },
  { name: "Islampur", district: "Uttar Dinajpur", state: "West Bengal", isMandi: true },
  { name: "Raiganj", district: "Uttar Dinajpur", state: "West Bengal", isMandi: true },
  { name: "Malda", district: "Malda", state: "West Bengal", isMandi: true, aliases: ["english bazar"] },
  { name: "Jalpaiguri", district: "Jalpaiguri", state: "West Bengal", isMandi: true, aliases: ["dhupguri", "maynaguri"] },
  { name: "Cooch Behar", district: "Cooch Behar", state: "West Bengal", isMandi: true, aliases: ["coochbehar", "dinhata"] },
  { name: "Alipurduar", district: "Alipurduar", state: "West Bengal", isMandi: true, aliases: ["falakata"] },
  { name: "Bardhaman", district: "Purba Bardhaman", state: "West Bengal", isMandi: true, aliases: ["burdwan", "kalna", "katwa", "memari"] },
  { name: "Hooghly", district: "Hooghly", state: "West Bengal", isMandi: true, aliases: ["tarakeswar", "arambagh", "sheoraphuli"] },
  { name: "Murshidabad", district: "Murshidabad", state: "West Bengal", isMandi: true, aliases: ["berhampore", "beldanga"] },
  { name: "Nadia", district: "Nadia", state: "West Bengal", isMandi: true, aliases: ["krishnanagar", "ranaghat", "chakdaha"] },
  { name: "Bankura", district: "Bankura", state: "West Bengal", isMandi: true, aliases: ["bishnupur"] },
  { name: "Midnapore", district: "Paschim Medinipur", state: "West Bengal", isMandi: true, aliases: ["kharagpur", "tamluk"] },
  { name: "Kolkata", district: "Kolkata", state: "West Bengal", isMandi: true, aliases: ["barasat", "koley market"] },

  // Bihar
  { name: "Patna", district: "Patna", state: "Bihar", isMandi: true, aliases: ["bihta", "fatuha"] },
  { name: "Purnia", district: "Purnia", state: "Bihar", isMandi: true, aliases: ["gulabbagh", "purnea"] },
  { name: "Kishanganj", district: "Kishanganj", state: "Bihar", isMandi: true },
  { name: "Katihar", district: "Katihar", state: "Bihar", isMandi: true },
  { name: "Araria", district: "Araria", state: "Bihar", isMandi: true, aliases: ["forbesganj"] },
  { name: "Muzaffarpur", district: "Muzaffarpur", state: "Bihar", isMandi: true },
  { name: "Darbhanga", district: "Darbhanga", state: "Bihar", isMandi: true },
  { name: "Bhagalpur", district: "Bhagalpur", state: "Bihar", isMandi: true },
  { name: "Gaya", district: "Gaya", state: "Bihar", isMandi: true },
  { name: "Begusarai", district: "Begusarai", state: "Bihar", isMandi: true },
  { name: "Samastipur", district: "Samastipur", state: "Bihar", isMandi: true },

  // Assam
  { name: "Guwahati", district: "Kamrup", state: "Assam", isMandi: true, aliases: ["pamohi", "fancy bazar"] },
  { name: "Nagaon", district: "Nagaon", state: "Assam", isMandi: true, aliases: ["dhubri", "hojai"] },
  { name: "Jorhat", district: "Jorhat", state: "Assam", isMandi: true },
  { name: "Dibrugarh", district: "Dibrugarh", state: "Assam", isMandi: true },
  { name: "Silchar", district: "Cachar", state: "Assam", isMandi: true },
  { name: "Barpeta", district: "Barpeta", state: "Assam", isMandi: true, aliases: ["howly"] },
  { name: "Tezpur", district: "Sonitpur", state: "Assam", isMandi: true },

  // Odisha
  { name: "Cuttack", district: "Cuttack", state: "Odisha", isMandi: true },
  { name: "Bhubaneswar", district: "Khordha", state: "Odisha", isMandi: true },
  { name: "Sambalpur", district: "Sambalpur", state: "Odisha", isMandi: true },
  { name: "Bargarh", district: "Bargarh", state: "Odisha", isMandi: true },
  { name: "Balasore", district: "Balasore", state: "Odisha", isMandi: true },
  { name: "Berhampur", district: "Ganjam", state: "Odisha", isMandi: true },

  // Uttar Pradesh
  { name: "Lucknow", district: "Lucknow", state: "Uttar Pradesh", isMandi: true },
  { name: "Varanasi", district: "Varanasi", state: "Uttar Pradesh", isMandi: true },
  { name: "Agra", district: "Agra", state: "Uttar Pradesh", isMandi: true },
  { name: "Kanpur", district: "Kanpur Nagar", state: "Uttar Pradesh", isMandi: true },
  { name: "Meerut", district: "Meerut", state: "Uttar Pradesh", isMandi: true },
  { name: "Prayagraj", district: "Prayagraj", state: "Uttar Pradesh", isMandi: true, aliases: ["allahabad"] },
  { name: "Gorakhpur", district: "Gorakhpur", state: "Uttar Pradesh", isMandi: true },
  { name: "Bareilly", district: "Bareilly", state: "Uttar Pradesh", isMandi: true },
  { name: "Aligarh", district: "Aligarh", state: "Uttar Pradesh", isMandi: true },
  { name: "Saharanpur", district: "Saharanpur", state: "Uttar Pradesh", isMandi: true },

  // Punjab
  { name: "Ludhiana", district: "Ludhiana", state: "Punjab", isMandi: true, aliases: ["khanna", "jagraon"] },
  { name: "Amritsar", district: "Amritsar", state: "Punjab", isMandi: true },
  { name: "Jalandhar", district: "Jalandhar", state: "Punjab", isMandi: true },
  { name: "Patiala", district: "Patiala", state: "Punjab", isMandi: true, aliases: ["rajpura"] },
  { name: "Bathinda", district: "Bathinda", state: "Punjab", isMandi: true },
  { name: "Moga", district: "Moga", state: "Punjab", isMandi: true },

  // Haryana
  { name: "Karnal", district: "Karnal", state: "Haryana", isMandi: true, aliases: ["taraori"] },
  { name: "Hisar", district: "Hisar", state: "Haryana", isMandi: true },
  { name: "Ambala", district: "Ambala", state: "Haryana", isMandi: true },
  { name: "Kurukshetra", district: "Kurukshetra", state: "Haryana", isMandi: true },
  { name: "Sirsa", district: "Sirsa", state: "Haryana", isMandi: true },
  { name: "Rohtak", district: "Rohtak", state: "Haryana", isMandi: true },

  // Maharashtra
  { name: "Nashik", district: "Nashik", state: "Maharashtra", isMandi: true, aliases: ["lasalgaon", "pimpalgaon", "kalwan"] },
  { name: "Pune", district: "Pune", state: "Maharashtra", isMandi: true, aliases: ["baramati", "gultekdi"] },
  { name: "Nagpur", district: "Nagpur", state: "Maharashtra", isMandi: true, aliases: ["kalamna"] },
  { name: "Solapur", district: "Solapur", state: "Maharashtra", isMandi: true },
  { name: "Kolhapur", district: "Kolhapur", state: "Maharashtra", isMandi: true },
  { name: "Aurangabad", district: "Chhatrapati Sambhajinagar", state: "Maharashtra", isMandi: true, aliases: ["sambhajinagar"] },
  { name: "Akola", district: "Akola", state: "Maharashtra", isMandi: true },

  // Madhya Pradesh
  { name: "Indore", district: "Indore", state: "Madhya Pradesh", isMandi: true },
  { name: "Bhopal", district: "Bhopal", state: "Madhya Pradesh", isMandi: true },
  { name: "Ujjain", district: "Ujjain", state: "Madhya Pradesh", isMandi: true },
  { name: "Jabalpur", district: "Jabalpur", state: "Madhya Pradesh", isMandi: true },
  { name: "Dewas", district: "Dewas", state: "Madhya Pradesh", isMandi: true },
  { name: "Neemuch", district: "Neemuch", state: "Madhya Pradesh", isMandi: true },
  { name: "Sagar", district: "Sagar", state: "Madhya Pradesh", isMandi: true },

  // Gujarat
  { name: "Rajkot", district: "Rajkot", state: "Gujarat", isMandi: true, aliases: ["gondal"] },
  { name: "Unjha", district: "Mehsana", state: "Gujarat", isMandi: true },
  { name: "Ahmedabad", district: "Ahmedabad", state: "Gujarat", isMandi: true },
  { name: "Surat", district: "Surat", state: "Gujarat", isMandi: true },
  { name: "Vadodara", district: "Vadodara", state: "Gujarat", isMandi: true },
  { name: "Junagadh", district: "Junagadh", state: "Gujarat", isMandi: true },

  // Rajasthan
  { name: "Jaipur", district: "Jaipur", state: "Rajasthan", isMandi: true, aliases: ["muhana"] },
  { name: "Kota", district: "Kota", state: "Rajasthan", isMandi: true },
  { name: "Bikaner", district: "Bikaner", state: "Rajasthan", isMandi: true },
  { name: "Jodhpur", district: "Jodhpur", state: "Rajasthan", isMandi: true },
  { name: "Sri Ganganagar", district: "Sri Ganganagar", state: "Rajasthan", isMandi: true, aliases: ["ganganagar"] },
  { name: "Alwar", district: "Alwar", state: "Rajasthan", isMandi: true },

  // Karnataka
  { name: "Bengaluru", district: "Bengaluru Urban", state: "Karnataka", isMandi: true, aliases: ["bangalore", "yeshwanthpur"] },
  { name: "Hubli", district: "Dharwad", state: "Karnataka", isMandi: true, aliases: ["hubballi"] },
  { name: "Mysuru", district: "Mysuru", state: "Karnataka", isMandi: true, aliases: ["mysore"] },
  { name: "Belagavi", district: "Belagavi", state: "Karnataka", isMandi: true, aliases: ["belgaum"] },
  { name: "Davangere", district: "Davangere", state: "Karnataka", isMandi: true },
  { name: "Raichur", district: "Raichur", state: "Karnataka", isMandi: true },

  // Tamil Nadu
  { name: "Chennai", district: "Chennai", state: "Tamil Nadu", isMandi: true, aliases: ["koyambedu"] },
  { name: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", isMandi: true },
  { name: "Madurai", district: "Madurai", state: "Tamil Nadu", isMandi: true },
  { name: "Erode", district: "Erode", state: "Tamil Nadu", isMandi: true },
  { name: "Salem", district: "Salem", state: "Tamil Nadu", isMandi: true },
  { name: "Thanjavur", district: "Thanjavur", state: "Tamil Nadu", isMandi: true },

  // Andhra Pradesh
  { name: "Guntur", district: "Guntur", state: "Andhra Pradesh", isMandi: true },
  { name: "Vijayawada", district: "NTR", state: "Andhra Pradesh", isMandi: true },
  { name: "Kurnool", district: "Kurnool", state: "Andhra Pradesh", isMandi: true },
  { name: "Visakhapatnam", district: "Visakhapatnam", state: "Andhra Pradesh", isMandi: true, aliases: ["vizag"] },
  { name: "Rajahmundry", district: "East Godavari", state: "Andhra Pradesh", isMandi: true },

  // Telangana
  { name: "Hyderabad", district: "Hyderabad", state: "Telangana", isMandi: true, aliases: ["bowenpally", "gaddiannaram"] },
  { name: "Warangal", district: "Warangal", state: "Telangana", isMandi: true, aliases: ["enumamula"] },
  { name: "Nizamabad", district: "Nizamabad", state: "Telangana", isMandi: true },
  { name: "Khammam", district: "Khammam", state: "Telangana", isMandi: true },
  { name: "Karimnagar", district: "Karimnagar", state: "Telangana", isMandi: true },
];

export const COMMON_FARM_CROPS: Array<{
  crop: string;
  varieties?: string[];
}> = [
  { crop: "Rice", varieties: ["Basmati", "Swarna", "Gobindobhog", "Miniket"] },
  { crop: "Paddy", varieties: ["Common", "Grade-A", "Swarna"] },
  { crop: "Wheat", varieties: ["Sharbati", "Lokwan", "Sonalika"] },
  { crop: "Potato", varieties: ["Jyoti", "Chandramukhi", "Pokhraj"] },
  { crop: "Onion", varieties: ["Nasik", "Red", "White"] },
  { crop: "Tomato", varieties: ["Hybrid", "Desi"] },
  { crop: "Mustard", varieties: ["Yellow", "Black", "Rai"] },
  { crop: "Maize", varieties: ["Yellow", "Hybrid"] },
  { crop: "Soyabean" },
  { crop: "Groundnut" },
  { crop: "Cotton" },
  { crop: "Gram" },
  { crop: "Masur Dal" },
  { crop: "Arhar (Tur)" },
  { crop: "Moong" },
  { crop: "Jute" },
  { crop: "Tea" },
  { crop: "Sugarcane" },
  { crop: "Banana" },
  { crop: "Mango" },
  { crop: "Cauliflower" },
  { crop: "Cabbage" },
  { crop: "Brinjal" },
  { crop: "Chilli" },
  { crop: "Ginger" },
  { crop: "Turmeric" },
  { crop: "Pumpkin" },
  { crop: "Bitter Gourd" },
];

/**
 * Resolves a city/district/APMC string to a canonical Indian state name when known.
 */
export function resolveIndianStateFromCity(rawQuery?: string | null): string | null {
  const q = (rawQuery || "")
    .trim()
    .toLowerCase()
    .replace(/\s+apmc$|\s+mandi$|\s+market$/i, "")
    .trim();
  if (!q || q.length < 2) return null;

  for (const loc of INDIA_FARM_LOCATIONS) {
    if (
      loc.name.toLowerCase() === q ||
      loc.district?.toLowerCase() === q ||
      loc.aliases?.some((a) => a.toLowerCase() === q)
    ) {
      return normalizeIndianStateName(loc.state);
    }
  }

  for (const loc of INDIA_FARM_LOCATIONS) {
    if (
      loc.name.toLowerCase().startsWith(q) ||
      loc.aliases?.some((a) => a.toLowerCase().startsWith(q))
    ) {
      return normalizeIndianStateName(loc.state);
    }
  }

  return null;
}

export function getLocationSuggestions(
  query: string,
  limit = 8
): SearchSuggestionItem[] {
  const q = query.trim();
  const ranked = q
    ? rankFuzzyItems(
        INDIA_FARM_LOCATIONS,
        q,
        (loc) => [
          loc.name,
          ...(loc.aliases ?? []),
          loc.district ?? "",
          loc.state,
        ],
        limit
      ).map((r) => r.item)
    : INDIA_FARM_LOCATIONS.slice(0, limit);

  return ranked.map((loc) => ({
    id: `loc-${loc.name}-${loc.state}`,
    value: loc.name,
    label: loc.name,
    subtitle:
      loc.district && loc.district !== loc.name
        ? `${loc.district}, ${loc.state}`
        : loc.state,
    badge: loc.isMandi ? "APMC" : undefined,
    state: loc.state,
    kind: "location",
  }));
}

export function getCropSuggestions(
  query: string,
  limit = 8
): SearchSuggestionItem[] {
  const q = query.trim();
  const items: SearchSuggestionItem[] = [];
  const seen = new Set<string>();

  for (const entry of COMMON_FARM_CROPS) {
    const msp = lookupMspBenchmark(entry.crop);
    const mspBadge = msp ? `MSP ₹${msp.mspPerQtl.toLocaleString("en-IN")}/qtl` : undefined;
    if (!seen.has(entry.crop.toLowerCase())) {
      seen.add(entry.crop.toLowerCase());
      items.push({
        id: `crop-${entry.crop}`,
        value: entry.crop,
        label: entry.crop,
        subtitle: entry.varieties?.slice(0, 3).join(" · "),
        badge: mspBadge,
        kind: "crop",
      });
    }
    const catalogSpecs = CROP_VARIETY_CATALOG[entry.crop] ?? [];
    for (const v of catalogSpecs) {
      const combo = `${v.variety} ${entry.crop}`;
      if (!seen.has(combo.toLowerCase())) {
        seen.add(combo.toLowerCase());
        items.push({
          id: `var-${combo}`,
          value: combo,
          label: combo,
          subtitle: entry.crop,
          badge: mspBadge,
          kind: "crop",
        });
      }
    }
  }

  if (!q) {
    return items.slice(0, limit);
  }

  return rankFuzzyItems(
    items,
    q,
    (it) => [it.label, it.subtitle ?? ""],
    limit
  ).map((r) => r.item);
}

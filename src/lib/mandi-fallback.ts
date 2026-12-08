import {
  getRegionForIndianState,
  normalizeIndianStateName,
  type IndianRegion,
} from "./india-states";
import type { MandiPriceRecord, MandiTrendPoint } from "./types";

function recentDate(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86400000);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export interface CuratedFallbackResult {
  records: MandiPriceRecord[];
  trend7d: MandiTrendPoint[];
  fallbackLevel: "district" | "state" | "regional" | "national";
  region: IndianRegion;
}

export function getCuratedMandiFallback(filters: {
  state: string;
  district?: string;
  commodity?: string;
  market?: string;
}): CuratedFallbackResult {
  const d0 = recentDate(0);
  const d1 = recentDate(1);
  const d2 = recentDate(2);
  const d3 = recentDate(3);
  const d4 = recentDate(4);

  const catalog: MandiPriceRecord[] = [
    // ================= EAST INDIA =================
    {
      id: "fb-wb-siliguri-rice",
      state: "West Bengal",
      district: "Darjeeling",
      market: "Siliguri",
      commodity: "Rice",
      variety: "Swarna / Miniket",
      arrivalDate: d0,
      minPrice: 3150,
      maxPrice: 3580,
      modalPrice: 3380,
    },
    {
      id: "fb-wb-siliguri-potato",
      state: "West Bengal",
      district: "Darjeeling",
      market: "Siliguri",
      commodity: "Potato",
      variety: "Jyoti",
      arrivalDate: d0,
      minPrice: 1320,
      maxPrice: 1620,
      modalPrice: 1480,
    },
    {
      id: "fb-wb-jalpaiguri-tomato",
      state: "West Bengal",
      district: "Jalpaiguri",
      market: "Dhupguri (Jalpaiguri)",
      commodity: "Tomato",
      variety: "Hybrid",
      arrivalDate: d0,
      minPrice: 1900,
      maxPrice: 2450,
      modalPrice: 2200,
    },
    {
      id: "fb-wb-kolkata-onion",
      state: "West Bengal",
      district: "Kolkata",
      market: "Kolkata (Posta Bazar)",
      commodity: "Onion",
      variety: "Nasik Red",
      arrivalDate: d0,
      minPrice: 2600,
      maxPrice: 3050,
      modalPrice: 2840,
    },
    {
      id: "fb-br-patna-wheat",
      state: "Bihar",
      district: "Patna",
      market: "Patna (Musallahpur)",
      commodity: "Wheat",
      variety: "Lokwan / HD-2967",
      arrivalDate: d0,
      minPrice: 2410,
      maxPrice: 2640,
      modalPrice: 2530,
    },
    {
      id: "fb-br-patna-maize",
      state: "Bihar",
      district: "Patna",
      market: "Patna",
      commodity: "Maize",
      variety: "Yellow Hybrid",
      arrivalDate: d0,
      minPrice: 2120,
      maxPrice: 2390,
      modalPrice: 2260,
    },
    {
      id: "fb-br-patna-potato",
      state: "Bihar",
      district: "Patna",
      market: "Patna",
      commodity: "Potato",
      variety: "Red / Jyoti",
      arrivalDate: d1,
      minPrice: 1360,
      maxPrice: 1650,
      modalPrice: 1510,
    },
    {
      id: "fb-br-purnia-rice",
      state: "Bihar",
      district: "Purnia",
      market: "Gulabbagh (Purnia)",
      commodity: "Rice",
      variety: "Common / Sona Masoori",
      arrivalDate: d2,
      minPrice: 2950,
      maxPrice: 3280,
      modalPrice: 3120,
    },
    {
      id: "fb-od-cuttack-rice",
      state: "Odisha",
      district: "Cuttack",
      market: "Cuttack (Banki)",
      commodity: "Rice",
      variety: "Swarna / Common",
      arrivalDate: d0,
      minPrice: 2890,
      maxPrice: 3210,
      modalPrice: 3050,
    },
    {
      id: "fb-od-sambalpur-moong",
      state: "Odisha",
      district: "Sambalpur",
      market: "Sambalpur",
      commodity: "Green Gram (Moong)",
      variety: "Local",
      arrivalDate: d1,
      minPrice: 7450,
      maxPrice: 8100,
      modalPrice: 7780,
    },
    {
      id: "fb-jh-ranchi-tomato",
      state: "Jharkhand",
      district: "Ranchi",
      market: "Ranchi (Pandra)",
      commodity: "Tomato",
      variety: "Desi",
      arrivalDate: d0,
      minPrice: 1750,
      maxPrice: 2250,
      modalPrice: 2020,
    },

    // ================= NORTH INDIA =================
    {
      id: "fb-pb-ludhiana-wheat",
      state: "Punjab",
      district: "Ludhiana",
      market: "Ludhiana",
      commodity: "Wheat",
      variety: "HD-2967",
      arrivalDate: d0,
      minPrice: 2425,
      maxPrice: 2610,
      modalPrice: 2540,
    },
    {
      id: "fb-pb-amritsar-paddy",
      state: "Punjab",
      district: "Amritsar",
      market: "Amritsar",
      commodity: "Paddy(Dhan)(Basmati)",
      variety: "1121 Basmati",
      arrivalDate: d1,
      minPrice: 3650,
      maxPrice: 4080,
      modalPrice: 3890,
    },
    {
      id: "fb-hr-karnal-wheat",
      state: "Haryana",
      district: "Karnal",
      market: "Karnal",
      commodity: "Wheat",
      variety: "Dara / WH-1105",
      arrivalDate: d0,
      minPrice: 2425,
      maxPrice: 2595,
      modalPrice: 2515,
    },
    {
      id: "fb-up-lucknow-wheat",
      state: "Uttar Pradesh",
      district: "Lucknow",
      market: "Lucknow",
      commodity: "Wheat",
      variety: "Dara",
      arrivalDate: d0,
      minPrice: 2390,
      maxPrice: 2560,
      modalPrice: 2480,
    },
    {
      id: "fb-up-agra-potato",
      state: "Uttar Pradesh",
      district: "Agra",
      market: "Agra",
      commodity: "Potato",
      variety: "Kufri Bahar",
      arrivalDate: d1,
      minPrice: 1280,
      maxPrice: 1520,
      modalPrice: 1410,
    },
    {
      id: "fb-rj-jaipur-mustard",
      state: "Rajasthan",
      district: "Jaipur",
      market: "Jaipur (Bassai)",
      commodity: "Mustard",
      variety: "Black / Sarson",
      arrivalDate: d0,
      minPrice: 5450,
      maxPrice: 5980,
      modalPrice: 5720,
    },
    {
      id: "fb-dl-azadpur-onion",
      state: "Delhi",
      district: "North Delhi",
      market: "Azadpur",
      commodity: "Onion",
      variety: "Red",
      arrivalDate: d0,
      minPrice: 2400,
      maxPrice: 3100,
      modalPrice: 2780,
    },
    {
      id: "fb-hp-shimla-apple",
      state: "Himachal Pradesh",
      district: "Shimla",
      market: "Shimla (Dhalli)",
      commodity: "Apple",
      variety: "Royal Delicious",
      arrivalDate: d0,
      minPrice: 6200,
      maxPrice: 8400,
      modalPrice: 7350,
    },
    {
      id: "fb-jk-srinagar-apple",
      state: "Jammu and Kashmir",
      district: "Srinagar",
      market: "Parimpora (Srinagar)",
      commodity: "Apple",
      variety: "Kashmir Delicious",
      arrivalDate: d1,
      minPrice: 5800,
      maxPrice: 7600,
      modalPrice: 6850,
    },
    {
      id: "fb-uk-dehradun-paddy",
      state: "Uttarakhand",
      district: "Dehradun",
      market: "Dehradun",
      commodity: "Paddy(Dhan)(Common)",
      variety: "Basmati / Grade-A",
      arrivalDate: d0,
      minPrice: 3250,
      maxPrice: 3780,
      modalPrice: 3540,
    },

    // ================= WEST INDIA =================
    {
      id: "fb-mh-nashik-onion",
      state: "Maharashtra",
      district: "Nashik",
      market: "Lasalgaon (Nashik)",
      commodity: "Onion",
      variety: "Red",
      arrivalDate: d0,
      minPrice: 2250,
      maxPrice: 2890,
      modalPrice: 2640,
    },
    {
      id: "fb-mh-pune-tomato",
      state: "Maharashtra",
      district: "Pune",
      market: "Pune",
      commodity: "Tomato",
      variety: "Local",
      arrivalDate: d1,
      minPrice: 1850,
      maxPrice: 2380,
      modalPrice: 2150,
    },
    {
      id: "fb-gj-rajkot-groundnut",
      state: "Gujarat",
      district: "Rajkot",
      market: "Rajkot",
      commodity: "Groundnut",
      variety: "Bold",
      arrivalDate: d0,
      minPrice: 5850,
      maxPrice: 6520,
      modalPrice: 6180,
    },
    {
      id: "fb-gj-rajkot-cotton",
      state: "Gujarat",
      district: "Rajkot",
      market: "Gondal (Rajkot)",
      commodity: "Cotton",
      variety: "Shankar-6",
      arrivalDate: d1,
      minPrice: 6950,
      maxPrice: 7480,
      modalPrice: 7240,
    },

    // ================= SOUTH INDIA =================
    {
      id: "fb-ka-bengaluru-tomato",
      state: "Karnataka",
      district: "Bengaluru",
      market: "Bengaluru (K.R. Market)",
      commodity: "Tomato",
      variety: "Nati / Hybrid",
      arrivalDate: d0,
      minPrice: 1950,
      maxPrice: 2550,
      modalPrice: 2280,
    },
    {
      id: "fb-tn-thanjavur-rice",
      state: "Tamil Nadu",
      district: "Thanjavur",
      market: "Thanjavur",
      commodity: "Rice",
      variety: "Ponni",
      arrivalDate: d0,
      minPrice: 3250,
      maxPrice: 3680,
      modalPrice: 3490,
    },
    {
      id: "fb-ap-guntur-chillies",
      state: "Andhra Pradesh",
      district: "Guntur",
      market: "Guntur",
      commodity: "Dry Chillies",
      variety: "Teja / Guntur Sannam",
      arrivalDate: d0,
      minPrice: 14200,
      maxPrice: 17500,
      modalPrice: 15900,
    },
    {
      id: "fb-tg-warangal-maize",
      state: "Telangana",
      district: "Warangal",
      market: "Warangal",
      commodity: "Maize",
      variety: "Yellow",
      arrivalDate: d1,
      minPrice: 2150,
      maxPrice: 2420,
      modalPrice: 2290,
    },
    {
      id: "fb-kl-ernakulam-banana",
      state: "Kerala",
      district: "Ernakulam",
      market: "Ernakulam (Aluva)",
      commodity: "Banana",
      variety: "Nendran",
      arrivalDate: d0,
      minPrice: 4100,
      maxPrice: 4850,
      modalPrice: 4520,
    },

    // ================= CENTRAL INDIA =================
    {
      id: "fb-mp-indore-soyabean",
      state: "Madhya Pradesh",
      district: "Indore",
      market: "Indore",
      commodity: "Soyabean",
      variety: "Yellow",
      arrivalDate: d0,
      minPrice: 4320,
      maxPrice: 4680,
      modalPrice: 4510,
    },
    {
      id: "fb-mp-bhopal-gram",
      state: "Madhya Pradesh",
      district: "Bhopal",
      market: "Bhopal",
      commodity: "Bengal Gram (Gram)",
      variety: "Desi",
      arrivalDate: d1,
      minPrice: 5450,
      maxPrice: 5920,
      modalPrice: 5690,
    },
    {
      id: "fb-cg-raipur-paddy",
      state: "Chhattisgarh",
      district: "Raipur",
      market: "Raipur",
      commodity: "Paddy(Dhan)(Common)",
      variety: "Swarna",
      arrivalDate: d0,
      minPrice: 2300,
      maxPrice: 2540,
      modalPrice: 2410,
    },

    // ================= NORTHEAST INDIA =================
    {
      id: "fb-as-guwahati-rice",
      state: "Assam",
      district: "Kamrup",
      market: "Guwahati (Pamohi)",
      commodity: "Rice",
      variety: "Joha / Aijong",
      arrivalDate: d0,
      minPrice: 3200,
      maxPrice: 3650,
      modalPrice: 3420,
    },
    {
      id: "fb-as-guwahati-ginger",
      state: "Assam",
      district: "Kamrup",
      market: "Guwahati",
      commodity: "Ginger (Green)",
      variety: "Nadia",
      arrivalDate: d1,
      minPrice: 5200,
      maxPrice: 6400,
      modalPrice: 5850,
    },
    {
      id: "fb-ml-shillong-potato",
      state: "Meghalaya",
      district: "East Khasi Hills",
      market: "Shillong (Bara Bazar)",
      commodity: "Potato",
      variety: "Meghalaya Local",
      arrivalDate: d0,
      minPrice: 1750,
      maxPrice: 2150,
      modalPrice: 1960,
    },
    {
      id: "fb-tr-agartala-rice",
      state: "Tripura",
      district: "West Tripura",
      market: "Agartala (Battala)",
      commodity: "Rice",
      variety: "Common",
      arrivalDate: d1,
      minPrice: 3080,
      maxPrice: 3420,
      modalPrice: 3250,
    },
  ];

  const canonicalState = normalizeIndianStateName(filters.state);
  const st = canonicalState.toLowerCase();
  const dist = (filters.district || "").trim().toLowerCase();
  const com = (filters.commodity || "").trim().toLowerCase();
  const mkt = (filters.market || "").trim().toLowerCase();
  const region = getRegionForIndianState(canonicalState);

  let fallbackLevel: CuratedFallbackResult["fallbackLevel"] = "national";

  // 1) District + State match
  let filtered = catalog.filter((r) => {
    const matchState = !st || r.state.toLowerCase() === st;
    const matchDist =
      !dist ||
      r.district.toLowerCase().includes(dist) ||
      r.market.toLowerCase().includes(dist);
    const matchCom = !com || r.commodity.toLowerCase().includes(com);
    const matchMkt =
      !mkt ||
      r.market.toLowerCase().includes(mkt) ||
      r.district.toLowerCase().includes(mkt);
    return matchState && matchDist && matchCom && matchMkt;
  });

  if (filtered.length > 0 && st && dist) {
    fallbackLevel = "district";
  } else if (filtered.length > 0 && st) {
    fallbackLevel = "state";
  }

  // 2) State-only match (ignoring district if exact town/district isn't in catalog)
  if (filtered.length === 0 && (st || com || mkt)) {
    filtered = catalog.filter((r) => {
      const matchState = !st || r.state.toLowerCase() === st;
      const matchCom = !com || r.commodity.toLowerCase().includes(com);
      const matchMkt =
        !mkt ||
        r.market.toLowerCase().includes(mkt) ||
        r.district.toLowerCase().includes(mkt);
      return matchState && matchCom && matchMkt;
    });
    if (filtered.length > 0 && st) {
      fallbackLevel = "state";
    }
  }

  // 3) Closest Regional match (North, East, West, South, Central, Northeast)
  if (filtered.length === 0 && region !== "All India") {
    const regionalRows = catalog.filter(
      (r) => getRegionForIndianState(r.state) === region
    );
    const matchingRegional = regionalRows.filter((r) => {
      const matchCom = !com || r.commodity.toLowerCase().includes(com);
      const matchMkt =
        !mkt ||
        r.market.toLowerCase().includes(mkt) ||
        r.district.toLowerCase().includes(mkt);
      return matchCom && matchMkt;
    });
    filtered = matchingRegional.length > 0 ? matchingRegional : regionalRows;
    fallbackLevel = "regional";
  }

  // 4) All-India curated mix as ultimate guarantee so UI is never empty
  if (filtered.length === 0) {
    const matchingNational = catalog.filter((r) => {
      const matchCom = !com || r.commodity.toLowerCase().includes(com);
      const matchMkt =
        !mkt ||
        r.market.toLowerCase().includes(mkt) ||
        r.district.toLowerCase().includes(mkt);
      return matchCom && matchMkt;
    });
    filtered =
      matchingNational.length > 0
        ? matchingNational
        : [
            catalog[0],
            catalog[4],
            catalog[11],
            catalog[21],
            catalog[25],
            catalog[30],
            catalog[33],
          ].filter(Boolean);
    fallbackLevel = region === "All India" ? "national" : "regional";
  }

  const lead = filtered[0];
  const baseModal = lead?.modalPrice ?? 2500;
  const baseMin = lead?.minPrice ?? 2250;
  const baseMax = lead?.maxPrice ?? 2750;

  const trend7d: MandiTrendPoint[] = [
    {
      date: d4,
      minPrice: Math.round(baseMin * 0.96),
      modalPrice: Math.round(baseModal * 0.96),
      maxPrice: Math.round(baseMax * 0.96),
      marketsCount: 3,
    },
    {
      date: d3,
      minPrice: Math.round(baseMin * 0.97),
      modalPrice: Math.round(baseModal * 0.97),
      maxPrice: Math.round(baseMax * 0.97),
      marketsCount: 4,
    },
    {
      date: d2,
      minPrice: Math.round(baseMin * 0.98),
      modalPrice: Math.round(baseModal * 0.98),
      maxPrice: Math.round(baseMax * 0.99),
      marketsCount: 3,
    },
    {
      date: d1,
      minPrice: Math.round(baseMin * 0.99),
      modalPrice: Math.round(baseModal * 0.99),
      maxPrice: Math.round(baseMax * 0.99),
      marketsCount: 5,
    },
    {
      date: d0,
      minPrice: baseMin,
      modalPrice: baseModal,
      maxPrice: baseMax,
      marketsCount: filtered.length,
    },
  ];

  return { records: filtered, trend7d, fallbackLevel, region };
}

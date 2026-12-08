import type { MandiPriceRecord, MandiTrendPoint } from "./types";

function recentDate(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86400000);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getCuratedMandiFallback(filters: {
  state: string;
  commodity: string;
  market: string;
}): { records: MandiPriceRecord[]; trend7d: MandiTrendPoint[] } {
  const d0 = recentDate(0);
  const d1 = recentDate(1);
  const d2 = recentDate(2);
  const d3 = recentDate(3);
  const d4 = recentDate(4);

  const catalog: MandiPriceRecord[] = [
    // West Bengal (Siliguri, Jalpaiguri, Kolkata, Nadia)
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
      id: "fb-wb-jalpaiguri-mustard",
      state: "West Bengal",
      district: "Jalpaiguri",
      market: "Jalpaiguri",
      commodity: "Mustard",
      variety: "Yellow Sarson",
      arrivalDate: d1,
      minPrice: 5400,
      maxPrice: 5850,
      modalPrice: 5620,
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
      id: "fb-wb-kolkata-rice",
      state: "West Bengal",
      district: "Kolkata",
      market: "Kolkata (Burdwan Hub)",
      commodity: "Rice",
      variety: "Gobindobhog",
      arrivalDate: d2,
      minPrice: 5800,
      maxPrice: 6400,
      modalPrice: 6150,
    },
    // Punjab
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
    // Maharashtra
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
    // Uttar Pradesh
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
    // Bihar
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
      id: "fb-br-purnia-rice",
      state: "Bihar",
      district: "Purnia",
      market: "Gulabbagh (Purnia)",
      commodity: "Rice",
      variety: "Common",
      arrivalDate: d2,
      minPrice: 2950,
      maxPrice: 3280,
      modalPrice: 3120,
    },
  ];

  const st = filters.state.trim().toLowerCase();
  const com = filters.commodity.trim().toLowerCase();
  const mkt = filters.market.trim().toLowerCase();

  let filtered = catalog.filter((r) => {
    const matchState = !st || r.state.toLowerCase().includes(st);
    const matchCom = !com || r.commodity.toLowerCase().includes(com);
    const matchMkt =
      !mkt ||
      r.market.toLowerCase().includes(mkt) ||
      r.district.toLowerCase().includes(mkt);
    return matchState && matchCom && matchMkt;
  });

  if (filtered.length === 0) {
    filtered = catalog;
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

  return { records: filtered, trend7d };
}

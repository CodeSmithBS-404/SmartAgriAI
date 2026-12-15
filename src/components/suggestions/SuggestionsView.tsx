"use client";

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  CloudRain,
  Compass,
  Droplets,
  Info,
  Lightbulb,
  Loader2,
  MapPin,
  MessageSquareText,
  Navigation,
  Plus,
  ScanLine,
  Search,
  ShieldAlert,
  Sparkles,
  Sprout,
  Thermometer,
  TrendingUp,
  Warehouse,
  Wind,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { parseCropPlaceQuery } from "@/lib/cropPlaceParser";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import type { MandiLookupResponse } from "@/lib/mandi-lookup";
import type { ActiveCropId, MandiPriceRecord } from "@/lib/types";

const RECENT_SUGGESTIONS_CROPS_KEY = "smartagri_suggestions_recent_crops";
const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

type HubCategory = "all" | "sell" | "store" | "field";

interface CropSuggestionProfile {
  id: string;
  mappedActiveId?: ActiveCropId;
  matchKeywords: string[];
  perishability: "low" | "moderate" | "high";
  idealTemp: string;
  idealRh: string;
  shelfLife: string;
  typicalYieldQtlPerAcre: number;
  benchmarkModalQtl: number;
}

const CORE_CROP_PROFILES: CropSuggestionProfile[] = [
  {
    id: "rice",
    mappedActiveId: "rice",
    matchKeywords: ["rice", "paddy", "dhan", "basmati", "swarna"],
    perishability: "low",
    idealTemp: "12–16°C",
    idealRh: "60–65%",
    shelfLife: "6–12 mo",
    typicalYieldQtlPerAcre: 20,
    benchmarkModalQtl: 2320,
  },
  {
    id: "potato",
    mappedActiveId: "potato",
    matchKeywords: ["potato", "aloo", "jyoti", "chandramukhi"],
    perishability: "moderate",
    idealTemp: "2–4°C",
    idealRh: "90–95%",
    shelfLife: "5–8 mo",
    typicalYieldQtlPerAcre: 85,
    benchmarkModalQtl: 1480,
  },
  {
    id: "wheat",
    mappedActiveId: "wheat",
    matchKeywords: ["wheat", "gehu", "kanak"],
    perishability: "low",
    idealTemp: "10–15°C",
    idealRh: "55–65%",
    shelfLife: "8–12 mo",
    typicalYieldQtlPerAcre: 18,
    benchmarkModalQtl: 2425,
  },
  {
    id: "mustard",
    mappedActiveId: "mustard",
    matchKeywords: ["mustard", "sarson", "rapeseed"],
    perishability: "low",
    idealTemp: "10–15°C",
    idealRh: "55–60%",
    shelfLife: "8–12 mo",
    typicalYieldQtlPerAcre: 9,
    benchmarkModalQtl: 5650,
  },
  {
    id: "tomato",
    mappedActiveId: "tomato",
    matchKeywords: ["tomato", "tamatar"],
    perishability: "high",
    idealTemp: "10–13°C",
    idealRh: "85–90%",
    shelfLife: "7–14 days",
    typicalYieldQtlPerAcre: 90,
    benchmarkModalQtl: 1950,
  },
  {
    id: "onion",
    matchKeywords: ["onion", "pyaj"],
    perishability: "moderate",
    idealTemp: "0–2°C",
    idealRh: "65–70%",
    shelfLife: "4–6 mo",
    typicalYieldQtlPerAcre: 75,
    benchmarkModalQtl: 2600,
  },
  {
    id: "maize",
    mappedActiveId: "maize",
    matchKeywords: ["maize", "corn", "makka"],
    perishability: "low",
    idealTemp: "10–14°C",
    idealRh: "60–65%",
    shelfLife: "6–10 mo",
    typicalYieldQtlPerAcre: 22,
    benchmarkModalQtl: 2225,
  },
  {
    id: "tea",
    mappedActiveId: "tea",
    matchKeywords: ["tea", "chai"],
    perishability: "moderate",
    idealTemp: "12–18°C",
    idealRh: "60–65%",
    shelfLife: "6–9 mo",
    typicalYieldQtlPerAcre: 12,
    benchmarkModalQtl: 16500,
  },
  {
    id: "pumpkin",
    matchKeywords: ["pumpkin", "kaddu"],
    perishability: "moderate",
    idealTemp: "10–13°C",
    idealRh: "60–70%",
    shelfLife: "2–3 mo",
    typicalYieldQtlPerAcre: 65,
    benchmarkModalQtl: 1350,
  },
  {
    id: "bitter gourd",
    matchKeywords: ["bitter gourd", "karela"],
    perishability: "high",
    idealTemp: "10–12°C",
    idealRh: "85–90%",
    shelfLife: "10–14 days",
    typicalYieldQtlPerAcre: 45,
    benchmarkModalQtl: 3200,
  },
  {
    id: "jute",
    matchKeywords: ["jute", "pat"],
    perishability: "low",
    idealTemp: "15–25°C",
    idealRh: "55–65%",
    shelfLife: "12 mo",
    typicalYieldQtlPerAcre: 14,
    benchmarkModalQtl: 5335,
  },
  {
    id: "masur dal",
    matchKeywords: ["masur", "lentil", "dal", "pulse"],
    perishability: "low",
    idealTemp: "10–16°C",
    idealRh: "55–60%",
    shelfLife: "10–12 mo",
    typicalYieldQtlPerAcre: 7,
    benchmarkModalQtl: 6450,
  },
  {
    id: "brinjal",
    matchKeywords: ["brinjal", "eggplant", "baingan", "begun"],
    perishability: "high",
    idealTemp: "10–12°C",
    idealRh: "90–95%",
    shelfLife: "7–10 days",
    typicalYieldQtlPerAcre: 95,
    benchmarkModalQtl: 2100,
  },
  {
    id: "banana",
    matchKeywords: ["banana", "kela", "kola"],
    perishability: "high",
    idealTemp: "13–14°C",
    idealRh: "85–90%",
    shelfLife: "7–21 days",
    typicalYieldQtlPerAcre: 130,
    benchmarkModalQtl: 2250,
  },
  {
    id: "ginger",
    matchKeywords: ["ginger", "adrak", "ada"],
    perishability: "moderate",
    idealTemp: "12–13°C",
    idealRh: "65–70%",
    shelfLife: "4–6 mo",
    typicalYieldQtlPerAcre: 55,
    benchmarkModalQtl: 7800,
  },
  {
    id: "chilli",
    matchKeywords: ["chilli", "chili", "mirch", "morich"],
    perishability: "high",
    idealTemp: "7–10°C",
    idealRh: "90–95%",
    shelfLife: "2–3 weeks",
    typicalYieldQtlPerAcre: 35,
    benchmarkModalQtl: 4800,
  },
];

function inferCustomCropProfile(
  rawName: string,
  modalOverride?: number
): CropSuggestionProfile {
  const lower = rawName.trim().toLowerCase();
  const highPerish =
    /(tomato|spinach|okra|bhindi|cauliflower|cabbage|banana|mango|papaya|guava|grape|chilli|coriander|brinjal|beans|cucumber|gourd|litchi|strawberry|mushroom|apple|orange)/.test(
      lower
    );
  const lowPerish =
    /(rice|paddy|wheat|maize|corn|millet|bajra|jowar|mustard|soybean|groundnut|sesame|gram|chana|dal|lentil|turmeric|haldi|cardamom|pepper|jute|cotton|sugarcane)/.test(
      lower
    );

  const perishability: "low" | "moderate" | "high" = highPerish
    ? "high"
    : lowPerish
      ? "low"
      : "moderate";

  return {
    id: lower,
    matchKeywords: [lower],
    perishability,
    idealTemp:
      perishability === "high"
        ? "8–12°C"
        : perishability === "low"
          ? "10–16°C"
          : "4–12°C",
    idealRh:
      perishability === "high"
        ? "88–95%"
        : perishability === "low"
          ? "55–65%"
          : "70–85%",
    shelfLife:
      perishability === "high"
        ? "7–14 days"
        : perishability === "low"
          ? "6–10 mo"
          : "1–4 mo",
    typicalYieldQtlPerAcre:
      perishability === "high" ? 60 : perishability === "low" ? 16 : 38,
    benchmarkModalQtl: modalOverride ?? (perishability === "low" ? 4200 : 2400),
  };
}

interface StoredRecentCrop {
  id: string;
  label: string;
}

function readRecentCrops(): StoredRecentCrop[] {
  try {
    const raw = localStorage.getItem(RECENT_SUGGESTIONS_CROPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredRecentCrop[];
    return Array.isArray(parsed)
      ? parsed.filter(
          (item) =>
            item && typeof item.id === "string" && typeof item.label === "string"
        )
      : [];
  } catch {
    return [];
  }
}

function writeRecentCrops(items: StoredRecentCrop[]) {
  try {
    localStorage.setItem(
      RECENT_SUGGESTIONS_CROPS_KEY,
      JSON.stringify(items.slice(0, 10))
    );
  } catch {
    // Ignore storage errors
  }
}

function fmt(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export const SuggestionsView = memo(function SuggestionsView() {
  const isClient = useIsClient();
  const {
    t,
    weather,
    activeCrop,
    updateActiveCrop,
    mandiData,
    fetchMandiPrices,
    priceUnit,
    savedScans,
    location,
    selectLocation,
    sendChatMessage,
    setActiveTab,
    showToast,
    showError,
  } = useApp();

  const [category, setCategory] = useState<HubCategory>("all");
  const [selectedCropId, setSelectedCropId] = useState<string>(
    activeCrop.cropId
  );
  const [rateLookup, setRateLookup] = useState<MandiLookupResponse | null>(null);
  const [rateLookupLoading, setRateLookupLoading] = useState(false);
  const [recentCrops, setRecentCrops] = useState<StoredRecentCrop[]>([]);
  const [cropSearchQuery, setCropSearchQuery] = useState("");
  const [comboOpen, setComboOpen] = useState(false);
  const [comboRect, setComboRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const comboAnchorRef = useRef<HTMLDivElement>(null);
  const comboPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setRecentCrops(readRecentCrops());
    });
    return () => {
      active = false;
    };
  }, []);

  const updateComboRect = useCallback(() => {
    if (!comboAnchorRef.current) return;
    const rect = comboAnchorRef.current.getBoundingClientRect();
    setComboRect({
      top: rect.bottom + 6,
      left: Math.max(12, rect.left),
      width: Math.min(rect.width, window.innerWidth - 24),
    });
  }, []);

  useEffect(() => {
    if (!comboOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const node = e.target as Node;
      if (
        comboAnchorRef.current?.contains(node) ||
        comboPopoverRef.current?.contains(node)
      ) {
        return;
      }
      setComboOpen(false);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setComboOpen(false);
    };
    const handleReposition = () => updateComboRect();

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [comboOpen, updateComboRect]);

  // Build localized label helper for core crops + dynamic live mandi commodities
  const getCropLabel = useMemo(() => {
    const map: Record<string, string> = {
      wheat: t.cropStage.crop_wheat,
      rice: t.cropStage.crop_rice,
      potato: t.cropStage.crop_potato,
      tomato: t.cropStage.crop_tomato,
      mustard: t.cropStage.crop_mustard,
      maize: t.cropStage.crop_maize,
      tea: t.cropStage.crop_tea,
      onion: t.suggestionsHub.crop_onion,
      pumpkin: t.suggestionsHub.crop_pumpkin,
      "bitter gourd": t.suggestionsHub.crop_bitter_gourd,
      jute: t.suggestionsHub.crop_jute,
      brinjal: t.suggestionsHub.crop_brinjal,
      banana: t.suggestionsHub.crop_banana,
      ginger: t.suggestionsHub.crop_ginger,
      chilli: t.suggestionsHub.crop_chilli,
    };
    return (id: string, fallbackName?: string) =>
      map[id.toLowerCase()] ?? fallbackName ?? id;
  }, [t.cropStage, t.suggestionsHub]);

  // Merge core crop profiles + live mandi commodities + recent/custom searched crops
  const cropOptions = useMemo(() => {
    const list: Array<{
      id: string;
      label: string;
      profile: CropSuggestionProfile;
      isDashboardActive: boolean;
      isRecent?: boolean;
    }> = [];

    const addOption = (
      profile: CropSuggestionProfile,
      rawLabel?: string,
      isRecent = false
    ) => {
      if (list.some((o) => o.id === profile.id)) return;
      list.push({
        id: profile.id,
        label: getCropLabel(profile.id, rawLabel),
        profile,
        isDashboardActive: profile.mappedActiveId === activeCrop.cropId,
        isRecent,
      });
    };

    // Put active dashboard crop first, then remaining core crops
    const activeFirst = CORE_CROP_PROFILES.find(
      (p) => p.mappedActiveId === activeCrop.cropId
    );
    if (activeFirst) addOption(activeFirst);
    for (const p of CORE_CROP_PROFILES) {
      if (p.id !== activeFirst?.id) addOption(p);
    }

    // Append unique live mandi commodities not already represented
    const records = mandiData?.records ?? [];
    for (const r of records) {
      const lower = r.commodity.trim().toLowerCase();
      if (!lower) continue;
      const alreadyExists = list.some(
        (opt) =>
          opt.id === lower ||
          opt.profile.matchKeywords.some((kw) => lower.includes(kw))
      );
      if (!alreadyExists) {
        addOption(inferCustomCropProfile(r.commodity, r.modalPrice), r.commodity);
      }
    }

    // Append saved recent/custom crops if not already present
    for (const rec of recentCrops) {
      const lower = rec.id.trim().toLowerCase();
      if (!lower) continue;
      if (!list.some((opt) => opt.id === lower)) {
        addOption(inferCustomCropProfile(rec.label), rec.label, true);
      }
    }

    return list;
  }, [activeCrop.cropId, getCropLabel, mandiData?.records, recentCrops]);

  const selectOrAddCrop = useCallback(
    (cropId: string, rawLabel?: string) => {
      const cleanId = cropId.trim().toLowerCase();
      if (!cleanId) return;
      const matched = cropOptions.find((o) => o.id === cleanId);
      const label =
        matched?.label ??
        (rawLabel?.trim() ||
          cleanId.replace(/\b\w/g, (ch) => ch.toUpperCase()));

      setSelectedCropId(cleanId);
      setCropSearchQuery("");
      setComboOpen(false);

      setRecentCrops((prev) => {
        const next = [
          { id: cleanId, label },
          ...prev.filter((item) => item.id !== cleanId),
        ].slice(0, 10);
        writeRecentCrops(next);
        return next;
      });
    },
    [cropOptions]
  );

  const parsedCropPlace = useMemo(
    () => parseCropPlaceQuery(cropSearchQuery),
    [cropSearchQuery]
  );

  const runCropPlaceLookup = useCallback(
    async (rawQuery: string) => {
      const q = rawQuery.trim();
      if (!q) return;
      const parsed = parseCropPlaceQuery(q);
      setComboOpen(false);
      setRateLookupLoading(true);

      if (parsed) {
        const cropLower = parsed.crop.toLowerCase();
        const matched = cropOptions.find(
          (opt) =>
            opt.id === cropLower ||
            opt.label.toLowerCase() === cropLower ||
            opt.profile.matchKeywords.some((kw) => cropLower.includes(kw))
        );
        selectOrAddCrop(matched?.id ?? parsed.crop, matched?.label ?? parsed.crop);
      }

      try {
        const res = await fetch(
          `/api/mandi/lookup?q=${encodeURIComponent(q)}`,
          { cache: "no-store" }
        );
        const data = (await res.json().catch(() => ({}))) as MandiLookupResponse & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Live rate lookup failed.");
        }
        setRateLookup(data);
        setCropSearchQuery(q);
      } catch (err) {
        showError(
          err instanceof Error ? err.message : "Live rate lookup failed."
        );
      } finally {
        setRateLookupLoading(false);
      }
    },
    [cropOptions, selectOrAddCrop, showError]
  );

  const filteredComboOptions = useMemo(() => {
    const q = cropSearchQuery.trim().toLowerCase();
    if (!q) return cropOptions;
    return cropOptions.filter(
      (opt) =>
        opt.id.includes(q) ||
        opt.label.toLowerCase().includes(q) ||
        opt.profile.matchKeywords.some((kw) => kw.includes(q))
    );
  }, [cropOptions, cropSearchQuery]);

  const showAddCustomOption = useMemo(() => {
    const q = cropSearchQuery.trim();
    if (q.length < 2) return false;
    const lower = q.toLowerCase();
    return !cropOptions.some(
      (opt) => opt.id === lower || opt.label.toLowerCase() === lower
    );
  }, [cropOptions, cropSearchQuery]);

  const activeOption = useMemo(
    () =>
      cropOptions.find((o) => o.id === selectedCropId) ?? cropOptions[0],
    [cropOptions, selectedCropId]
  );

  const selectedCropName = activeOption.label;
  const cropProfile = activeOption.profile;
  const isSyncedWithDashboard =
    cropProfile.mappedActiveId === activeCrop.cropId;

  const stageMetrics = useMemo(
    () =>
      computeCropStageMetrics(
        cropProfile.mappedActiveId ?? activeCrop.cropId,
        isSyncedWithDashboard ? activeCrop.stageKey : "vegetative",
        isSyncedWithDashboard ? activeCrop.sowingDate : ""
      ),
    [
      activeCrop.cropId,
      activeCrop.sowingDate,
      activeCrop.stageKey,
      cropProfile.mappedActiveId,
      isSyncedWithDashboard,
    ]
  );
  const stageName = t.cropStage[`stage_${stageMetrics.effectiveStage}`];
  const stageAction = t.cropStage[`action_${stageMetrics.effectiveStage}`];

  // Market sellout computations filtered for the selected crop
  const marketStats = useMemo(() => {
    const allRecords = mandiData?.records ?? [];
    const matchingRecords = allRecords.filter((rec) => {
      const comm = rec.commodity.toLowerCase();
      return cropProfile.matchKeywords.some((kw) => comm.includes(kw));
    });

    const hasExactLive = matchingRecords.length > 0;
    const referencePool: MandiPriceRecord[] = hasExactLive
      ? matchingRecords
      : allRecords;

    if (referencePool.length === 0) {
      const benchmark = cropProfile.benchmarkModalQtl;
      const spreadQtl = Math.round(benchmark * 0.08);
      return {
        hasExactLive: false,
        hasComparableLive: false,
        best: null,
        lowest: null,
        modalQtl: benchmark,
        spreadQtl,
        extraProfitPerAcre: Math.round(
          spreadQtl * cropProfile.typicalYieldQtlPerAcre
        ),
        sellNowRecommended: cropProfile.perishability === "high",
        transportThresholdQtl: 120,
        breakEvenQtl: Math.round(benchmark * 0.85),
        breakEvenKg: ((benchmark * 0.85) / 100).toFixed(2),
      };
    }

    let best = referencePool[0];
    let lowest = referencePool[0];
    for (const rec of referencePool) {
      if (rec.modalPrice > best.modalPrice) best = rec;
      if (rec.modalPrice < lowest.modalPrice) lowest = rec;
    }

    const modalQtl = hasExactLive
      ? best.modalPrice
      : cropProfile.benchmarkModalQtl;
    const spreadQtl = hasExactLive
      ? Math.max(
          Math.round(best.modalPrice - lowest.modalPrice),
          Math.round(best.maxPrice - best.minPrice)
        )
      : Math.round(modalQtl * 0.09);

    const extraProfitPerAcre = Math.round(
      spreadQtl * cropProfile.typicalYieldQtlPerAcre
    );
    const sellNowRecommended =
      cropProfile.perishability === "high" ||
      (hasExactLive &&
        (best.modalPrice >= best.minPrice * 1.1 || spreadQtl >= 180));
    const transportThresholdQtl = Math.max(80, Math.round(spreadQtl * 0.45));
    const breakEvenQtl = Math.max(500, Math.round(modalQtl * 0.86));
    const breakEvenKg = (breakEvenQtl / 100).toFixed(2);

    return {
      hasExactLive,
      hasComparableLive: !hasExactLive && allRecords.length > 0,
      best,
      lowest,
      modalQtl,
      spreadQtl,
      extraProfitPerAcre,
      sellNowRecommended,
      transportThresholdQtl,
      breakEvenQtl,
      breakEvenKg,
    };
  }, [cropProfile, mandiData?.records]);

  // Storage & spoilage risk computations for the selected crop under live weather
  const storageStats = useMemo(() => {
    const temp = Math.round(weather?.currentTemp ?? 26);
    const humidity = Math.round(weather?.humidity ?? 65);
    const rain = Math.round(weather?.rainRiskPercent ?? 20);

    let riskScore = 0;
    if (cropProfile.perishability === "high") riskScore += 2;
    else if (cropProfile.perishability === "moderate") riskScore += 1;
    if (humidity >= 75) riskScore += 2;
    else if (humidity >= 62) riskScore += 1;
    if (temp >= 30 || rain >= 50) riskScore += 1;

    const spoilageRisk: "low" | "moderate" | "high" =
      riskScore >= 4 ? "high" : riskScore >= 2 ? "moderate" : "low";

    const perishabilityLabel =
      cropProfile.perishability === "high"
        ? t.suggestionsHub.riskHigh
        : cropProfile.perishability === "moderate"
          ? t.suggestionsHub.riskModerate
          : t.suggestionsHub.riskLow;

    const spoilageLabel =
      spoilageRisk === "high"
        ? t.suggestionsHub.riskHigh
        : spoilageRisk === "moderate"
          ? t.suggestionsHub.riskModerate
          : t.suggestionsHub.riskLow;

    const recommendColdStorage =
      cropProfile.perishability !== "high" && !marketStats.sellNowRecommended;

    const guidanceText = recommendColdStorage
      ? fmt(t.suggestionsHub.storeHoldDesc, { crop: selectedCropName })
      : fmt(t.suggestionsHub.storeSellDesc, {
          crop: selectedCropName,
          humidity,
          temp,
        });

    return {
      temp,
      humidity,
      spoilageRisk,
      perishabilityLabel,
      spoilageLabel,
      recommendColdStorage,
      guidanceText,
    };
  }, [
    cropProfile.perishability,
    marketStats.sellNowRecommended,
    selectedCropName,
    t.suggestionsHub,
    weather?.currentTemp,
    weather?.humidity,
    weather?.rainRiskPercent,
  ]);

  // Spray & Leaf Health computations tailored to the selected crop
  const fieldStats = useMemo(() => {
    const rain = Math.round(weather?.rainRiskPercent ?? 20);
    const wind = Math.round(weather?.windKmh ?? 9);
    const sprayUnsafe = rain >= 35 || wind > 15;
    const latestScan =
      savedScans.find((s) =>
        cropProfile.matchKeywords.some((kw) =>
          s.cropName.toLowerCase().includes(kw)
        )
      ) ??
      savedScans[0] ??
      null;

    return {
      rain,
      wind,
      sprayUnsafe,
      sprayTitle: sprayUnsafe
        ? fmt(t.smartSuggestions.rainSprayAlertTitle, { rain })
        : t.smartSuggestions.calmSprayTitle,
      sprayDesc: sprayUnsafe
        ? fmt(t.smartSuggestions.rainSprayAlertDesc, {
            crop: selectedCropName,
          })
        : fmt(t.smartSuggestions.calmSprayDesc, {
            wind,
            rain,
            crop: selectedCropName,
          }),
      latestScan,
      diseaseTitle: latestScan
        ? fmt(t.smartSuggestions.latestScanFollowupTitle, {
            disease: latestScan.diseaseName,
          })
        : t.smartSuggestions.noRecentScanTitle,
      diseaseDesc: latestScan
        ? fmt(t.smartSuggestions.latestScanFollowupDesc, {
            crop: latestScan.cropName,
            severity: latestScan.severity,
          })
        : t.smartSuggestions.noRecentScanDesc,
    };
  }, [
    cropProfile.matchKeywords,
    savedScans,
    selectedCropName,
    t.smartSuggestions,
    weather?.rainRiskPercent,
    weather?.windKmh,
  ]);

  const showSell = category === "all" || category === "sell";
  const showStore = category === "all" || category === "store";
  const showField = category === "all" || category === "field";

  const bestModalQtl = marketStats.modalQtl;
  const bestModalKg = (bestModalQtl / 100).toFixed(2);
  const spreadKg = (marketStats.spreadQtl / 100).toFixed(2);

  const handleSetDashboardCrop = () => {
    if (!cropProfile.mappedActiveId) return;
    updateActiveCrop({ cropId: cropProfile.mappedActiveId });
    showToast(
      fmt(t.advisor.activeCropSetToast, { crop: selectedCropName }),
      "success"
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      {/* Header & Interactive Searchable Crop Combobox Bar */}
      <section className="agri-glass-card relative p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/15 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-[#064E3B] dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {location.city}, {location.state} • {selectedCropName}
                </span>
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                  isSyncedWithDashboard
                    ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                }`}
              >
                {isSyncedWithDashboard
                  ? t.suggestionsHub.syncedActiveBadge
                  : t.suggestionsHub.customCropBadge}
              </span>
            </div>

            <h1 className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-2xl">
              {t.suggestionsHub.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.suggestionsHub.subtitle}
            </p>
          </div>

          {/* Horizontal scrollable category pills */}
          <div
            role="tablist"
            aria-label={t.suggestionsHub.title}
            className="no-scrollbar flex w-full max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-emerald-950/10 bg-white/85 p-1.5 dark:border-white/[0.14] dark:bg-[#1A2430] md:w-auto"
          >
            {(
              [
                { id: "all", label: t.suggestionsHub.tabAll },
                { id: "sell", label: t.suggestionsHub.tabSell },
                { id: "store", label: t.suggestionsHub.tabStore },
                { id: "field", label: t.suggestionsHub.tabField },
              ] as const
            ).map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(item.id)}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 ${
                    active
                      ? "bg-gradient-to-r from-[#064E3B] to-teal-700 text-white shadow-sm dark:from-emerald-600 dark:to-teal-600"
                      : "text-slate-700 hover:bg-emerald-50 hover:text-[#064E3B] dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Searchable Crop Combobox + Quick & Recent Crop Pills */}
        <div className="mt-4 space-y-3 border-t border-emerald-950/10 pt-4 dark:border-white/[0.08]">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:max-w-lg">
              <label
                htmlFor="suggestions-crop-combobox"
                className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                {t.suggestionsHub.cropSelectorLabel}
              </label>

              <div ref={comboAnchorRef} className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                <input
                  id="suggestions-crop-combobox"
                  type="text"
                  role="combobox"
                  aria-expanded={comboOpen}
                  aria-controls="suggestions-crop-listbox"
                  aria-autocomplete="list"
                  value={comboOpen ? cropSearchQuery : selectedCropName}
                  onFocus={() => {
                    updateComboRect();
                    setComboOpen(true);
                  }}
                  onClick={() => {
                    updateComboRect();
                    setComboOpen(true);
                  }}
                  onChange={(e) => {
                    setCropSearchQuery(e.target.value);
                    updateComboRect();
                    setComboOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const q = cropSearchQuery.trim();
                      if (!q) return;
                      if (parsedCropPlace) {
                        void runCropPlaceLookup(q);
                      } else if (filteredComboOptions.length > 0 && !showAddCustomOption) {
                        selectOrAddCrop(
                          filteredComboOptions[0].id,
                          filteredComboOptions[0].label
                        );
                      } else {
                        selectOrAddCrop(q, q);
                      }
                    }
                  }}
                  placeholder={t.suggestionsHub.cropPlaceSearchPlaceholder}
                  className="min-h-[44px] w-full rounded-2xl border border-emerald-950/15 bg-white py-2 pl-10 pr-20 text-base font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:border-emerald-400 sm:text-sm"
                />
                {(cropSearchQuery || comboOpen) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (cropSearchQuery) {
                        setCropSearchQuery("");
                      } else {
                        setComboOpen(false);
                      }
                    }}
                    aria-label={t.common.clear}
                    className="absolute right-11 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={rateLookupLoading || !cropSearchQuery.trim()}
                  onClick={() => {
                    const q = cropSearchQuery.trim();
                    if (!q) return;
                    if (parsedCropPlace) {
                      void runCropPlaceLookup(q);
                    } else {
                      selectOrAddCrop(q, q);
                    }
                  }}
                  aria-label={t.common.search}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl bg-[#064E3B] text-white transition-colors hover:bg-[#043b2d] disabled:opacity-40 dark:bg-emerald-600"
                >
                  {rateLookupLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {/* Quick Crop + Place Example Chips */}
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {["Potato · Panjipara", "Rice · Siliguri", "Mustard · Patna"].map(
                  (sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => void runCropPlaceLookup(sample)}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] transition-colors hover:bg-emerald-500/18 dark:text-emerald-300"
                    >
                      <MapPin className="h-3 w-3" />
                      <span>{sample}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            {cropProfile.mappedActiveId && !isSyncedWithDashboard && (
              <button
                type="button"
                onClick={handleSetDashboardCrop}
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-emerald-500/30 bg-emerald-500/12 px-4 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-500/20 active:scale-[0.98] dark:text-emerald-300 sm:self-end"
              >
                <Sprout className="h-3.5 w-3.5" />
                <span>{t.suggestionsHub.setDashboardCropBtn}</span>
              </button>
            )}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {cropOptions.map((opt) => {
              const selected = opt.id === activeOption.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectOrAddCrop(opt.id, opt.label)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    selected
                      ? "border-emerald-600 bg-[#064E3B] text-white shadow-xs dark:border-emerald-400 dark:bg-emerald-600"
                      : "border-emerald-950/12 bg-white/85 text-slate-700 hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  {opt.isDashboardActive && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        selected ? "bg-amber-300" : "bg-emerald-500"
                      }`}
                    />
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Portal: Searchable Crop Combobox Dropdown (never clipped by glass card) */}
      {isClient &&
        comboOpen &&
        comboRect &&
        createPortal(
          <div
            ref={comboPopoverRef}
            id="suggestions-crop-listbox"
            role="listbox"
            style={{
              top: comboRect.top,
              left: comboRect.left,
              width: comboRect.width,
            }}
            className="agri-thin-scrollbar fixed z-[90] max-h-72 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 text-slate-900 shadow-2xl dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-100"
          >
            {parsedCropPlace && (
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault();
                  void runCropPlaceLookup(cropSearchQuery.trim());
                }}
                className="mb-1 flex w-full items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/14 px-3 py-2.5 text-left text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-500/22 dark:text-emerald-300"
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {t.suggestionsHub.liveRateTitle}: {parsedCropPlace.crop} •{" "}
                  {parsedCropPlace.place}
                </span>
              </button>
            )}

            {showAddCustomOption && !parsedCropPlace && (
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectOrAddCrop(cropSearchQuery.trim(), cropSearchQuery.trim());
                }}
                className="mb-1 flex w-full items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-3 py-2.5 text-left text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {fmt(t.suggestionsHub.searchAndAddCrop, {
                    crop: cropSearchQuery.trim(),
                  })}
                </span>
              </button>
            )}

            {recentCrops.length > 0 && !cropSearchQuery.trim() && (
              <div className="mb-1.5 border-b border-slate-200/70 pb-1.5 dark:border-white/[0.08]">
                <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.suggestionsHub.recentCropsLabel}
                </p>
                <div className="flex flex-wrap gap-1 px-1.5">
                  {recentCrops.slice(0, 5).map((rec) => (
                    <button
                      key={`rec-${rec.id}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectOrAddCrop(rec.id, rec.label);
                      }}
                      className="rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.1] dark:bg-[#111820] dark:text-slate-200 dark:hover:text-emerald-300"
                    >
                      {rec.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.suggestionsHub.allSupportedCropsLabel}
            </p>

            {filteredComboOptions.map((opt) => {
              const selected = opt.id === activeOption.id;
              return (
                <button
                  key={`opt-${opt.id}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOrAddCrop(opt.id, opt.label);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                    selected
                      ? "bg-emerald-50 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2 truncate">
                    <Sprout className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {opt.isDashboardActive
                      ? t.suggestionsHub.syncedActiveBadge
                      : t.suggestionsHub.customCropInsightBadge}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {/* Live Location Rate Card for "Crop + Place" Lookups (e.g., Potato from Panjipara) */}
      {(rateLookupLoading || rateLookup) && (
        <section className="agri-glass-card p-5 sm:p-6">
          {rateLookupLoading ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.suggestionsHub.rateLookupLoading}</span>
              </div>
              <div className="shimmer-skeleton h-16 w-full rounded-2xl" />
            </div>
          ) : (
            rateLookup && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>
                          {rateLookup.parsed.crop} •{" "}
                          {rateLookup.resolvedPlace?.label ||
                            rateLookup.parsed.place}
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                          rateLookup.matchLevel === "exact_market"
                            ? "bg-emerald-600 text-white"
                            : rateLookup.matchLevel === "district_apmc"
                              ? "bg-sky-500/15 text-sky-800 dark:text-sky-200"
                              : rateLookup.matchLevel === "state_regional"
                                ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                : "bg-rose-500/15 text-rose-800 dark:text-rose-200"
                        }`}
                      >
                        {rateLookup.matchLevel === "exact_market"
                          ? t.suggestionsHub.exactMandiMatch
                          : rateLookup.matchLevel === "district_apmc"
                            ? fmt(t.suggestionsHub.districtApmcMatch, {
                                km: rateLookup.primaryRecord?.distanceKm ?? "~18",
                              })
                            : rateLookup.matchLevel === "state_regional"
                              ? t.suggestionsHub.stateRegionalMatch
                              : t.suggestionsHub.noLiveRateMatch}
                      </span>
                    </div>

                    <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-slate-50">
                      {t.suggestionsHub.liveRateTitle}
                    </h2>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {rateLookup.source}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRateLookup(null)}
                    aria-label={t.common.dismiss}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {rateLookup.primaryRecord ? (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="glass-panel p-4 lg:col-span-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {rateLookup.primaryRecord.market} (
                        {rateLookup.primaryRecord.district},{" "}
                        {rateLookup.primaryRecord.state})
                      </p>
                      <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                        <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                          ₹
                          {rateLookup.primaryRecord.modalPrice.toLocaleString(
                            "en-IN"
                          )}
                          <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                            {" "}
                            /qtl
                          </span>
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-extrabold text-[#064E3B] dark:text-emerald-300">
                          ₹{rateLookup.primaryRecord.pricePerKg.toFixed(2)} /kg
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span>
                          {t.suggestionsHub.minMaxRangeLabel}: ₹
                          {rateLookup.primaryRecord.minPrice}–₹
                          {rateLookup.primaryRecord.maxPrice}
                        </span>
                        {rateLookup.primaryRecord.arrivalDate && (
                          <span>
                            {t.suggestionsHub.arrivalDateLabel}:{" "}
                            {rateLookup.primaryRecord.arrivalDate}
                          </span>
                        )}
                        {rateLookup.primaryRecord.distanceKm !== null && (
                          <span>
                            {fmt(t.suggestionsHub.awayKm, {
                              km: rateLookup.primaryRecord.distanceKm,
                            })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="glass-panel p-4 lg:col-span-7">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {t.suggestionsHub.nearbyMandisTitle}
                      </p>
                      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {rateLookup.nearbyMarkets.slice(0, 4).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2 text-xs dark:border-white/[0.08] dark:bg-[#111820]"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900 dark:text-slate-100">
                                {m.market}
                              </p>
                              <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                                {m.district}
                                {m.distanceKm !== null
                                  ? ` • ${m.distanceKm} km`
                                  : ""}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                                ₹{m.modalPrice}
                              </p>
                              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                ₹{m.pricePerKg.toFixed(2)}/kg
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-amber-300/60 bg-amber-50/80 p-4 text-xs dark:border-amber-500/25 dark:bg-amber-950/35">
                    <p className="font-semibold text-amber-900 dark:text-amber-200">
                      {rateLookup.notice ||
                        fmt(t.suggestionsHub.noLiveRateDesc, {
                          crop: rateLookup.parsed.crop,
                          place: rateLookup.parsed.place,
                        })}
                    </p>
                    {rateLookup.nearbyMarkets.length > 0 && (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {rateLookup.nearbyMarkets.slice(0, 4).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-white/85 px-3 py-2 dark:border-white/[0.08] dark:bg-[#111820]"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900 dark:text-slate-100">
                                {m.market}, {m.state}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                {m.arrivalDate}
                                {m.distanceKm !== null
                                  ? ` • ${m.distanceKm} km`
                                  : ""}
                              </p>
                            </div>
                            <span className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                              ₹{m.modalPrice}/qtl
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Direct Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const stateTarget =
                        rateLookup.primaryRecord?.state ||
                        rateLookup.resolvedPlace?.state ||
                        location.state;
                      const districtTarget =
                        rateLookup.primaryRecord?.district ||
                        rateLookup.resolvedPlace?.district ||
                        "";
                      void fetchMandiPrices(
                        {
                          state: stateTarget,
                          district: districtTarget,
                          commodity: rateLookup.parsed.crop,
                          market: rateLookup.primaryRecord?.market || "",
                        },
                        true,
                        true
                      );
                      setActiveTab("market");
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-transform hover:opacity-95 active:scale-[0.98] dark:from-emerald-600 dark:to-teal-600"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>{t.suggestionsHub.calculateProfitCta}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        rateLookup.resolvedPlace?.lat != null &&
                        rateLookup.resolvedPlace?.lon != null
                      ) {
                        void selectLocation({
                          name: rateLookup.resolvedPlace.name,
                          district: rateLookup.resolvedPlace.district,
                          state: rateLookup.resolvedPlace.state,
                          country: "IN",
                          lat: rateLookup.resolvedPlace.lat,
                          lon: rateLookup.resolvedPlace.lon,
                          label: rateLookup.resolvedPlace.label,
                        });
                      }
                      setActiveTab("storage");
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-950/15 bg-white px-4 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#1A2430] dark:text-emerald-300 dark:hover:bg-white/10"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>
                      {fmt(t.suggestionsHub.findColdStorageCta, {
                        place:
                          rateLookup.resolvedPlace?.name ||
                          rateLookup.parsed.place,
                      })}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("chat");
                      void sendChatMessage(
                        `What is the current mandi price and selling advice for ${rateLookup.parsed.crop} in ${
                          rateLookup.resolvedPlace?.label ||
                          rateLookup.parsed.place
                        }?`,
                        `${rateLookup.parsed.crop} • ${rateLookup.parsed.place}`
                      );
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-4 py-1.5 text-xs font-bold text-sky-800 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    <span>{t.suggestionsHub.askCopilotRateCta}</span>
                  </button>
                </div>
              </div>
            )
          )}
        </section>
      )}

      {category === "all" && (
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-300" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {t.suggestionsHub.allInsightsHeading} • {selectedCropName}
          </h2>
        </div>
      )}

      {/* Main Sell + Store Split Grid */}
      {(showSell || showStore) && (
        <div
          className={`content-auto-section grid grid-cols-1 gap-5 ${
            showSell && showStore ? "lg:grid-cols-12" : ""
          }`}
        >
          {/* WHERE TO SELL */}
          {showSell && (
            <section
              className={`agri-glass-card flex flex-col justify-between p-5 sm:p-6 ${
                showStore ? "lg:col-span-7" : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-[#B45309] dark:text-amber-300">
                      <TrendingUp className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t.suggestionsHub.tabSell}
                      </p>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                        {t.suggestionsHub.bestMandiLabel}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                      marketStats.sellNowRecommended
                        ? "bg-emerald-500/15 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-300"
                        : "bg-amber-500/15 text-[#92400E] dark:bg-amber-500/20 dark:text-amber-300"
                    }`}
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {marketStats.sellNowRecommended
                      ? t.suggestionsHub.verdictSellNow
                      : t.suggestionsHub.verdictHoldWatch}
                  </span>
                </div>

                {!marketStats.hasExactLive && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50/80 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-200">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                    <span>
                      {fmt(t.suggestionsHub.noLiveMandiNote, {
                        crop: selectedCropName,
                      })}
                    </span>
                  </div>
                )}

                {/* Primary Mandi Metrics */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="glass-panel p-3.5 sm:col-span-1">
                    <p className="truncate text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {marketStats.hasExactLive && marketStats.best
                        ? marketStats.best.commodity
                        : selectedCropName}
                    </p>
                    <p className="mt-1 text-xl font-black text-emerald-700 dark:text-emerald-400">
                      {priceUnit === "kg"
                        ? `₹${bestModalKg}`
                        : `₹${bestModalQtl.toLocaleString("en-IN")}`}
                      <span className="ml-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {priceUnit === "kg" ? "/kg" : "/qtl"}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {priceUnit === "kg"
                        ? `₹${bestModalQtl.toLocaleString("en-IN")}/qtl`
                        : `≈ ₹${bestModalKg}/kg`}
                    </p>
                  </div>

                  <div className="glass-panel p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {t.suggestionsHub.priceSpreadLabel}
                    </p>
                    <p className="mt-1 text-xl font-black text-slate-900 dark:text-slate-50">
                      +
                      {priceUnit === "kg"
                        ? `₹${spreadKg}`
                        : `₹${marketStats.spreadQtl.toLocaleString("en-IN")}`}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {marketStats.best
                        ? `${marketStats.best.market}, ${marketStats.best.state}`
                        : `${location.city}, ${location.state}`}
                    </p>
                  </div>

                  <div className="glass-panel p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {t.suggestionsHub.extraProfitLabel}
                    </p>
                    <p className="mt-1 text-xl font-black text-amber-700 dark:text-amber-300">
                      +₹{marketStats.extraProfitPerAcre.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {cropProfile.typicalYieldQtlPerAcre}{" "}
                      {t.common.quintals.toLowerCase()} /{" "}
                      {t.common.acreShort}
                    </p>
                  </div>
                </div>

                {/* Sellout Checklist */}
                <div className="glass-panel mt-4 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {t.suggestionsHub.selloutChecklistTitle}
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {[
                      t.suggestionsHub.selloutTip1,
                      t.suggestionsHub.selloutTip2,
                      fmt(t.suggestionsHub.selloutTip3, {
                        threshold: marketStats.transportThresholdQtl,
                      }),
                      fmt(t.suggestionsHub.selloutTip4, {
                        breakEvenQtl: marketStats.breakEvenQtl,
                        breakEvenKg: marketStats.breakEvenKg,
                      }),
                    ].map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("market")}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-transform duration-150 hover:opacity-95 active:scale-[0.98] dark:from-emerald-600 dark:to-teal-600"
                >
                  <span>
                    {t.suggestionsHub.openProfitCalcCta.replace(" →", "")}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </section>
          )}

          {/* WHERE TO STORE */}
          {showStore && (
            <section
              className={`agri-glass-card flex flex-col justify-between p-5 sm:p-6 ${
                showSell ? "lg:col-span-5" : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-700 dark:text-sky-300">
                      <Warehouse className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t.suggestionsHub.tabStore}
                      </p>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                        {t.suggestionsHub.storageRecTitle}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                      storageStats.recommendColdStorage
                        ? "bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300"
                        : "bg-amber-500/15 text-[#92400E] dark:bg-amber-500/20 dark:text-amber-300"
                    }`}
                  >
                    {storageStats.recommendColdStorage
                      ? t.suggestionsHub.verdictHoldStorage
                      : t.suggestionsHub.verdictSellNow}
                  </span>
                </div>

                <p className="glass-panel mt-4 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {storageStats.guidanceText}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="glass-panel p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {t.suggestionsHub.perishabilityLabel}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-slate-50">
                      {storageStats.perishabilityLabel}
                    </p>
                  </div>

                  <div className="glass-panel p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {t.suggestionsHub.spoilageRiskLabel}
                    </p>
                    <p
                      className={`mt-1 text-sm font-extrabold ${
                        storageStats.spoilageRisk === "high"
                          ? "text-rose-600 dark:text-rose-400"
                          : storageStats.spoilageRisk === "moderate"
                            ? "text-amber-700 dark:text-amber-300"
                            : "text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {storageStats.spoilageLabel}
                    </p>
                  </div>

                  <div className="glass-panel flex items-center gap-2.5 p-3.5">
                    <Thermometer className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {t.suggestionsHub.idealTempLabel}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                        {cropProfile.idealTemp}
                      </p>
                    </div>
                  </div>

                  <div className="glass-panel flex items-center gap-2.5 p-3.5">
                    <Droplets className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {t.suggestionsHub.idealRhLabel}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                        {cropProfile.idealRh}
                      </p>
                    </div>
                  </div>

                  <div className="glass-panel col-span-2 flex items-center justify-between gap-2 p-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                      <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      {t.suggestionsHub.shelfLifeLabel}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                      {cropProfile.shelfLife}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("storage")}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-emerald-950/15 bg-white px-4 py-2.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 active:scale-[0.98] dark:border-white/[0.14] dark:bg-[#1A2430] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
                >
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>
                    {t.suggestionsHub.locateStorageCta.replace(" →", "")}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </section>
          )}
        </div>
      )}

      {/* CROP & FIELD CARE */}
      {showField && (
        <section className="content-auto-section agri-glass-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300">
              <Sprout className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.suggestionsHub.tabField}
              </p>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                {t.suggestionsHub.fieldCareTitle}
              </h3>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Active Stage Action */}
            <div className="glass-panel flex flex-col justify-between gap-3 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <Sprout className="h-4 w-4" />
                    {t.suggestionsHub.fieldStageAction}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                    {stageName}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-extrabold text-slate-900 dark:text-slate-50">
                  {selectedCropName} •{" "}
                  {fmt(t.cropStage.dayProgress, {
                    day: stageMetrics.daysElapsed,
                    total: stageMetrics.totalDays,
                  })}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {stageAction}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("advisor")}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
              >
                <span>
                  {t.suggestionsHub.openCropAdvisorCta.replace(" →", "")}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Spray & Weather Window */}
            <div className="glass-panel flex flex-col justify-between gap-3 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      fieldStats.sprayUnsafe
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {fieldStats.sprayUnsafe ? (
                      <CloudRain className="h-4 w-4" />
                    ) : (
                      <Wind className="h-4 w-4" />
                    )}
                    {t.suggestionsHub.fieldSprayWindow}
                  </span>
                  <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {fieldStats.wind} km/h
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-extrabold text-slate-900 dark:text-slate-50">
                  {fieldStats.sprayTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {fieldStats.sprayDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
              >
                <span>{t.nav.dashboard}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Preventive Leaf Health */}
            <div className="glass-panel flex flex-col justify-between gap-3 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                    {fieldStats.latestScan && !fieldStats.latestScan.isHealthy ? (
                      <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    ) : (
                      <ScanLine className="h-4 w-4" />
                    )}
                    {t.suggestionsHub.fieldDiseaseCheck}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-extrabold text-slate-900 dark:text-slate-50">
                  {fieldStats.diseaseTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {fieldStats.diseaseDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("scanner")}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.14] dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
              >
                <span>
                  {t.suggestionsHub.openLeafScannerCta.replace(" →", "")}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
});

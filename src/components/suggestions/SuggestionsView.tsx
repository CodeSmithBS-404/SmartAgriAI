"use client";

import React, {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudRain,
  Compass,
  Droplets,
  Info,
  Lightbulb,
  Loader2,
  MapPin,
  MessageSquareText,
  Mic,
  MicOff,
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
import {
  rankMandiRecords,
  type MandiRankBadge,
  type MandiSortMode,
} from "@/lib/dsa/geoRanking";
import { mandiLookupLruCache } from "@/lib/dsa/lruCache";
import {
  getCropSuggestions,
  getLocationSuggestions,
} from "@/lib/searchCatalog";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { parseCropPlaceQuery, resolveCropAliases } from "@/lib/cropPlaceParser";
import {
  getVarietySpec,
  matchesVariety,
  mergeVarieties,
  normalizeVarietyName,
} from "@/lib/cropVarieties";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import {
  computeUnifiedMarketMetrics,
  computeVarietyMiniRates,
} from "@/lib/marketMath";
import { lookupMspBenchmark } from "@/lib/mspData";
import type { MandiLookupResponse } from "@/lib/mandi-lookup";
import type { ActiveCropId } from "@/lib/types";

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
    language,
    weather,
    activeCrop,
    updateActiveCrop,
    mandiData,
    fetchMandiPrices,
    priceUnit,
    setPriceUnit,
    setMarketPrefill,
    suggestionsJumpQuery,
    setSuggestionsJumpQuery,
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
  const [selectedVariety, setSelectedVariety] = useState<string>("all");
  const [otherSort, setOtherSort] = useState<MandiSortMode>("best");
  const [otherVarietyFilter, setOtherVarietyFilter] = useState<string>("all");
  const [transportRatePerKm] = useState<number>(2);
  const [rateLookup, setRateLookup] = useState<MandiLookupResponse | null>(null);
  const [rateLookupLoading, setRateLookupLoading] = useState(false);
  const [recentCrops, setRecentCrops] = useState<StoredRecentCrop[]>([]);
  const [cropSearchQuery, setCropSearchQuery] = useState("");
  const deferredCropSearch = useDeferredValue(cropSearchQuery);
  const [showAllOtherLocations, setShowAllOtherLocations] = useState(false);
  const [comboOpen, setComboOpen] = useState(false);
  const [comboRect, setComboRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const comboAnchorRef = useRef<HTMLDivElement>(null);
  const comboPopoverRef = useRef<HTMLDivElement>(null);
  const cropStripRef = useRef<HTMLDivElement>(null);

  const scrollCropStrip = (dir: -1 | 1) => {
    cropStripRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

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
      "masur dal": "Masur Dal",
      brinjal: t.suggestionsHub.crop_brinjal,
      banana: t.suggestionsHub.crop_banana,
      ginger: t.suggestionsHub.crop_ginger,
      chilli: t.suggestionsHub.crop_chilli,
    };
    const toTitleCase = (val: string) =>
      val
        .trim()
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
    return (id: string, fallbackName?: string) =>
      map[id.toLowerCase()] ??
      (fallbackName ? toTitleCase(fallbackName) : toTitleCase(id));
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
      setSelectedVariety("all");
      setOtherVarietyFilter("all");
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
    async (rawQuery: string, varietyOverride?: string | null) => {
      const q = rawQuery.trim();
      if (!q) return;
      const parsed = parseCropPlaceQuery(q);
      const effectiveVariety =
        varietyOverride !== undefined
          ? varietyOverride
          : parsed?.variety || null;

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

      if (effectiveVariety && effectiveVariety !== "all") {
        setSelectedVariety(effectiveVariety);
        setOtherVarietyFilter(effectiveVariety);
      } else {
        setSelectedVariety("all");
        setOtherVarietyFilter("all");
      }

      try {
        const params = new URLSearchParams({
          q,
          transportRate: String(transportRatePerKm),
        });
        if (effectiveVariety && effectiveVariety !== "all") {
          params.set("variety", effectiveVariety);
        }
        const lookupUrl = `/api/mandi/lookup?${params.toString()}`;
        const lruCached = mandiLookupLruCache.get(lookupUrl) as
          | MandiLookupResponse
          | undefined;
        if (lruCached) {
          setRateLookup(lruCached);
          setCropSearchQuery(q);
          return;
        }

        const res = await fetch(lookupUrl, {
          cache: "no-store",
        });
        const data = (await res.json().catch(() => ({}))) as MandiLookupResponse & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Live rate lookup failed.");
        }
        mandiLookupLruCache.set(lookupUrl, data);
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
    [cropOptions, selectOrAddCrop, showError, transportRatePerKm]
  );

  const voice = useVoiceInput(language, (text, isFinal) => {
    setCropSearchQuery(text);
    if (isFinal) {
      const parsedVoice = parseCropPlaceQuery(text);
      if (parsedVoice) {
        void runCropPlaceLookup(text);
      } else {
        selectOrAddCrop(text, text);
      }
    }
  });

  useEffect(() => {
    if (!suggestionsJumpQuery?.query) return;
    const q = suggestionsJumpQuery.query;
    const timer = window.setTimeout(() => {
      const p = parseCropPlaceQuery(q);
      if (p) {
        void runCropPlaceLookup(q);
      } else {
        selectOrAddCrop(q, q);
      }
      setSuggestionsJumpQuery(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    suggestionsJumpQuery,
    runCropPlaceLookup,
    selectOrAddCrop,
    setSuggestionsJumpQuery,
  ]);

  const filteredComboOptions = useMemo(() => {
    const q = deferredCropSearch.trim().toLowerCase();
    if (!q) return cropOptions;
    return cropOptions.filter(
      (opt) =>
        opt.id.includes(q) ||
        opt.label.toLowerCase().includes(q) ||
        opt.profile.matchKeywords.some((kw) => kw.includes(q))
    );
  }, [cropOptions, deferredCropSearch]);

  const showAddCustomOption = useMemo(() => {
    const q = deferredCropSearch.trim();
    if (q.length < 2) return false;
    const lower = q.toLowerCase();
    return !cropOptions.some(
      (opt) => opt.id === lower || opt.label.toLowerCase() === lower
    );
  }, [cropOptions, deferredCropSearch]);

  const activeOption = useMemo(
    () =>
      cropOptions.find((o) => o.id === selectedCropId) ?? cropOptions[0],
    [cropOptions, selectedCropId]
  );

  const selectedCropName = activeOption.label;
  const cropProfile = activeOption.profile;
  const canonicalCropName = useMemo(
    () => resolveCropAliases(activeOption.id).canonical,
    [activeOption.id]
  );
  const availableVarietiesForCrop = useMemo(() => {
    const liveVars: string[] = [];
    for (const r of mandiData?.records ?? []) {
      const comm = r.commodity.toLowerCase();
      if (cropProfile.matchKeywords.some((kw) => comm.includes(kw)) && r.variety) {
        liveVars.push(r.variety);
      }
    }
    if (
      rateLookup?.parsed.crop &&
      rateLookup.parsed.crop.toLowerCase() === canonicalCropName.toLowerCase() &&
      rateLookup.availableVarieties
    ) {
      liveVars.push(...rateLookup.availableVarieties);
    }
    return mergeVarieties(canonicalCropName, liveVars);
  }, [
    canonicalCropName,
    cropProfile.matchKeywords,
    mandiData?.records,
    rateLookup,
  ]);
  const activeVarietySpec = useMemo(
    () =>
      selectedVariety !== "all"
        ? getVarietySpec(canonicalCropName, selectedVariety)
        : null,
    [canonicalCropName, selectedVariety]
  );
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

  // Unified market, spread, break-even, transport limit & MSP calculations
  const unifiedMetrics = useMemo(
    () =>
      computeUnifiedMarketMetrics({
        crop: canonicalCropName,
        matchKeywords: cropProfile.matchKeywords,
        variety: selectedVariety,
        liveRecords: mandiData?.records ?? [],
        lookupResult: rateLookup,
        fallbackBenchmarkQtl: cropProfile.benchmarkModalQtl,
        fallbackYieldQtlPerAcre: cropProfile.typicalYieldQtlPerAcre,
        perishability: cropProfile.perishability,
      }),
    [
      canonicalCropName,
      cropProfile.benchmarkModalQtl,
      cropProfile.matchKeywords,
      cropProfile.perishability,
      cropProfile.typicalYieldQtlPerAcre,
      mandiData?.records,
      rateLookup,
      selectedVariety,
    ]
  );

  const varietyMiniRates = useMemo(
    () =>
      computeVarietyMiniRates({
        crop: canonicalCropName,
        varieties: availableVarietiesForCrop,
        matchKeywords: cropProfile.matchKeywords,
        liveRecords: mandiData?.records ?? [],
        lookupResult: rateLookup,
        fallbackBenchmarkQtl: cropProfile.benchmarkModalQtl,
      }),
    [
      availableVarietiesForCrop,
      canonicalCropName,
      cropProfile.benchmarkModalQtl,
      cropProfile.matchKeywords,
      mandiData?.records,
      rateLookup,
    ]
  );

  const marketStats = useMemo(
    () => ({
      hasExactLive: unifiedMetrics.isLiveData,
      hasComparableLive: false,
      best: unifiedMetrics.bestMarket,
      lowest: unifiedMetrics.lowestMarket,
      modalQtl: unifiedMetrics.modalPerQtl,
      spreadQtl: unifiedMetrics.spreadPerQtl,
      extraProfitPerAcre: unifiedMetrics.estExtraProfitPerAcre,
      sellNowRecommended: unifiedMetrics.sellNowRecommended,
      transportThresholdQtl: unifiedMetrics.maxTransportPerQtl,
      transportThresholdKg: unifiedMetrics.maxTransportPerKg.toFixed(2),
      breakEvenQtl: unifiedMetrics.breakEvenPerQtl,
      breakEvenKg: unifiedMetrics.breakEvenPerKg.toFixed(2),
    }),
    [unifiedMetrics]
  );

  const effectivePerishability = useMemo(() => {
    if (activeVarietySpec?.perishabilityOverride) {
      return activeVarietySpec.perishabilityOverride.toLowerCase() as
        | "low"
        | "moderate"
        | "high";
    }
    return cropProfile.perishability;
  }, [activeVarietySpec, cropProfile.perishability]);

  const effectiveShelfLife =
    activeVarietySpec?.shelfLifeDays || cropProfile.shelfLife;

  const mspBenchmark = unifiedMetrics.mspBenchmark;

  const otherLocationsSorted = useMemo(() => {
    const raw = rateLookup?.otherLocations ?? [];
    const filtered =
      otherVarietyFilter === "all"
        ? raw
        : raw.filter((item) => matchesVariety(item.variety, otherVarietyFilter));

    return rankMandiRecords(filtered, {
      userLat: location.lat,
      userLon: location.lon,
      sortMode: otherSort,
      getNetQtl: (item) =>
        Math.max(
          0,
          item.modalPrice - (item.distanceKm ?? 0) * transportRatePerKm
        ),
      getDistanceKm: (item) => item.distanceKm,
    });
  }, [
    location.lat,
    location.lon,
    otherSort,
    otherVarietyFilter,
    rateLookup?.otherLocations,
    transportRatePerKm,
  ]);

  const topArbitrageHighlight = useMemo(() => {
    const list = rateLookup?.otherLocations ?? [];
    if (list.length === 0) return null;
    const bestNet = [...list].sort(
      (a, b) => b.priceDiffPerQtl - a.priceDiffPerQtl
    )[0];
    if (!bestNet || bestNet.priceDiffPerQtl < 80) return null;
    return bestNet;
  }, [rateLookup?.otherLocations]);

  // Storage & spoilage risk computations for the selected crop under live weather
  const storageStats = useMemo(() => {
    const temp = Math.round(weather?.currentTemp ?? 26);
    const humidity = Math.round(weather?.humidity ?? 65);
    const rain = Math.round(weather?.rainRiskPercent ?? 20);

    let riskScore = 0;
    if (effectivePerishability === "high") riskScore += 2;
    else if (effectivePerishability === "moderate") riskScore += 1;
    if (humidity >= 75) riskScore += 2;
    else if (humidity >= 62) riskScore += 1;
    if (temp >= 30 || rain >= 50) riskScore += 1;

    const spoilageRisk: "low" | "moderate" | "high" =
      riskScore >= 4 ? "high" : riskScore >= 2 ? "moderate" : "low";

    const perishabilityLabel =
      effectivePerishability === "high"
        ? t.suggestionsHub.riskHigh
        : effectivePerishability === "moderate"
          ? t.suggestionsHub.riskModerate
          : t.suggestionsHub.riskLow;

    const spoilageLabel =
      spoilageRisk === "high"
        ? t.suggestionsHub.riskHigh
        : spoilageRisk === "moderate"
          ? t.suggestionsHub.riskModerate
          : t.suggestionsHub.riskLow;

    const recommendColdStorage =
      effectivePerishability !== "high" && !marketStats.sellNowRecommended;

    const baseGuidance = recommendColdStorage
      ? fmt(t.suggestionsHub.storeHoldDesc, {
          crop:
            selectedVariety !== "all"
              ? `${selectedVariety} ${selectedCropName}`
              : selectedCropName,
        })
      : fmt(t.suggestionsHub.storeSellDesc, {
          crop:
            selectedVariety !== "all"
              ? `${selectedVariety} ${selectedCropName}`
              : selectedCropName,
          humidity,
          temp,
        });

    const varietyExtraNote = activeVarietySpec?.storageNote?.[language]
      ? ` ${activeVarietySpec.storageNote[language]}`
      : "";

    const guidanceText = `${baseGuidance}${varietyExtraNote}`;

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
    activeVarietySpec,
    effectivePerishability,
    language,
    marketStats.sellNowRecommended,
    selectedCropName,
    selectedVariety,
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
      <section className="agri-glass-card relative p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

          {/* Category Segmented Tabs (2x2 on mobile, inline flex wrap on tablet/desktop — zero mid-word clipping) */}
          <div
            role="tablist"
            aria-label={t.suggestionsHub.title}
            className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-emerald-950/10 bg-white/85 p-1.5 dark:border-white/[0.14] dark:bg-[#1A2430] sm:inline-flex sm:w-auto sm:flex-wrap sm:rounded-full"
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
                  className={`min-h-[36px] min-w-0 overflow-hidden truncate whitespace-nowrap rounded-xl px-3 py-1.5 text-center text-xs font-bold transition-colors duration-200 sm:rounded-full sm:px-3.5 ${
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

        {/* Row 1: Clean Search Bar + Field Dosage Calculator Action */}
        <div className="mt-4 space-y-3 border-t border-emerald-950/10 pt-4 dark:border-white/[0.08]">
          <div>
            <label
              htmlFor="suggestions-crop-combobox"
              className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              {t.suggestionsHub.cropSelectorLabel}
            </label>

            <div className="mt-1.5 flex flex-col gap-2.5 lg:flex-row lg:items-center">
              <div
                ref={comboAnchorRef}
                className="relative flex min-w-0 flex-1 items-center"
              >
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
                      } else if (
                        filteredComboOptions.length > 0 &&
                        !showAddCustomOption
                      ) {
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
                  className="min-h-[44px] w-full rounded-2xl border border-emerald-950/15 bg-white py-2 pl-10 pr-28 text-base font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:border-emerald-400 sm:text-sm"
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
                    className={`absolute ${
                      voice.supported ? "right-20" : "right-11"
                    } top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                {voice.supported && (
                  <button
                    type="button"
                    onClick={voice.toggleListening}
                    aria-label={
                      voice.listening
                        ? t.suggestionsHub.voiceListening
                        : t.suggestionsHub.voiceSearchBtn
                    }
                    title={
                      voice.listening
                        ? t.suggestionsHub.voiceListening
                        : t.suggestionsHub.voiceSearchBtn
                    }
                    className={`absolute right-11 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full transition-colors ${
                      voice.listening
                        ? "animate-pulse bg-emerald-500 text-white ring-4 ring-emerald-400/35"
                        : "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-white/10"
                    }`}
                  >
                    {voice.listening ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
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

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("advisor")}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-500/20 active:scale-[0.98] dark:text-teal-300"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>{t.suggestionsHub.openDosageCalcPill}</span>
                </button>

                {cropProfile.mappedActiveId && !isSyncedWithDashboard && (
                  <button
                    type="button"
                    onClick={handleSetDashboardCrop}
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-4 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-500/20 active:scale-[0.98] dark:text-emerald-300"
                  >
                    <Sprout className="h-3.5 w-3.5" />
                    <span>{t.suggestionsHub.setDashboardCropBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Crop Selector Pills (Scrollable + Fade Masks + Desktop Chevrons) */}
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCropStrip(-1)}
              aria-label="Scroll crops left"
              className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-950/12 bg-white text-slate-600 shadow-xs hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-300 dark:hover:bg-white/10 md:inline-flex"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <div className="relative min-w-0 flex-1 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-gradient-to-r from-white/90 to-transparent dark:from-[#111820]/95"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-white/90 to-transparent dark:from-[#111820]/95"
              />
              <div
                ref={cropStripRef}
                className="no-scrollbar flex items-center gap-2 overflow-x-auto scroll-smooth pl-2 pr-6 py-0.5"
              >
                {cropOptions.map((opt) => {
                  const selected = opt.id === activeOption.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => selectOrAddCrop(opt.id, opt.label)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        selected
                          ? "border-emerald-600 bg-[#064E3B] text-white shadow-xs dark:border-emerald-400 dark:bg-emerald-600"
                          : "border-emerald-950/12 bg-white/90 text-slate-700 hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10"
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

            <button
              type="button"
              onClick={() => scrollCropStrip(1)}
              aria-label="Scroll crops right"
              className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-950/12 bg-white text-slate-600 shadow-xs hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-300 dark:hover:bg-white/10 md:inline-flex"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Row 3: Elevated Informative Variety Bar Directly Below Crop Row */}
          {availableVarietiesForCrop.length > 0 && (
            <div className="mt-3 rounded-2xl border border-emerald-950/10 bg-emerald-50/70 p-3.5 dark:border-white/10 dark:bg-[#161F2A]">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                  {t.suggestionsHub.varietyFilterLabel} • {selectedCropName}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 ring-1 ring-emerald-950/10 dark:bg-[#111820] dark:text-slate-200 dark:ring-white/10">
                  {selectedVariety === "all"
                    ? t.suggestionsHub.allVarieties
                    : `${selectedVariety}${
                        activeVarietySpec?.gradeTag
                          ? ` • ${activeVarietySpec.gradeTag}`
                          : ""
                      }`}
                </span>
              </div>

              <div className="relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-emerald-50/90 to-transparent dark:from-[#161F2A]/95"
                />
                <div className="no-scrollbar flex items-stretch gap-2 overflow-x-auto scroll-smooth pr-4 pb-0.5">
                  {["all", ...availableVarietiesForCrop].map((varName) => {
                    const normalizedVar =
                      varName === "all"
                        ? "all"
                        : normalizeVarietyName(varName, canonicalCropName);
                    const isVarActive =
                      selectedVariety.toLowerCase() ===
                      normalizedVar.toLowerCase();
                    const summary =
                      normalizedVar !== "all"
                        ? varietyMiniRates[normalizedVar.toLowerCase()]
                        : null;

                    return (
                      <button
                        key={`var-${normalizedVar}`}
                        type="button"
                        onClick={() => {
                          setSelectedVariety(normalizedVar);
                          setOtherVarietyFilter(normalizedVar);
                          if (rateLookup) {
                            void runCropPlaceLookup(
                              `${rateLookup.parsed.crop} from ${rateLookup.parsed.place}`,
                              normalizedVar
                            );
                          }
                        }}
                        className={`flex shrink-0 flex-col justify-center rounded-xl border px-3 py-2 text-left transition-colors ${
                          isVarActive
                            ? "border-teal-600 bg-teal-600 text-white shadow-xs dark:border-teal-400 dark:bg-teal-500"
                            : "border-emerald-950/10 bg-white/90 text-slate-800 hover:border-teal-400 hover:bg-white dark:border-white/[0.1] dark:bg-[#1A2430] dark:text-slate-100 dark:hover:bg-[#1e2a38]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {summary?.isLive && (
                            <span
                              title="Live AGMARKNET arrivals"
                              className={`h-1.5 w-1.5 rounded-full ${
                                isVarActive ? "bg-amber-300" : "bg-emerald-500"
                              }`}
                            />
                          )}
                          <span className="whitespace-nowrap text-xs font-extrabold">
                            {normalizedVar === "all"
                              ? t.suggestionsHub.allVarieties
                              : normalizedVar}
                          </span>
                          {summary?.gradeTag && (
                            <span
                              className={`rounded-md px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                                isVarActive
                                  ? "bg-white/20 text-white"
                                  : "bg-emerald-500/12 text-[#064E3B] dark:bg-emerald-500/15 dark:text-emerald-300"
                              }`}
                            >
                              {summary.gradeTag}
                            </span>
                          )}
                        </div>
                        {summary && (
                          <span
                            className={`mt-0.5 text-[10px] font-semibold ${
                              isVarActive
                                ? "text-emerald-50"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {priceUnit === "kg"
                              ? `₹${summary.modalPerKg.toFixed(2)}/kg`
                              : `₹${summary.modalPerQtl.toLocaleString("en-IN")}/qtl`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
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

            {cropSearchQuery.trim().length >= 2 && (
              <>
                {getCropSuggestions(cropSearchQuery, 4)
                  .filter(
                    (item) =>
                      !filteredComboOptions.some(
                        (opt) =>
                          opt.label.toLowerCase() === item.label.toLowerCase()
                      )
                  )
                  .map((item) => (
                    <button
                      key={`sug-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={false}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectOrAddCrop(item.value, item.label);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                    >
                      <span className="flex min-w-0 items-center gap-2 truncate">
                        <Sprout className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="shrink-0 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-[#064E3B] dark:text-emerald-300">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}

                {getLocationSuggestions(cropSearchQuery, 4).map((loc) => (
                  <button
                    key={`loc-${loc.id}`}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      const queryStr = `${selectedCropName} from ${loc.value}`;
                      setCropSearchQuery(queryStr);
                      void runCropPlaceLookup(queryStr);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-500/15"
                  >
                    <span className="flex min-w-0 items-center gap-2 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span className="truncate">
                        {selectedCropName} · {loc.label}
                      </span>
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      {loc.state}
                    </span>
                  </button>
                ))}
              </>
            )}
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
                      <p
                        title={`${rateLookup.primaryRecord.market} (${rateLookup.primaryRecord.district}, ${rateLookup.primaryRecord.state})`}
                        className="break-words text-xs font-bold uppercase leading-snug tracking-wider text-slate-500 dark:text-slate-400"
                      >
                        {rateLookup.primaryRecord.market} (
                        {rateLookup.primaryRecord.district},{" "}
                        {rateLookup.primaryRecord.state})
                      </p>
                      <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                        <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                          ₹
                          {priceUnit === "kg"
                            ? rateLookup.primaryRecord.pricePerKg.toFixed(2)
                            : rateLookup.primaryRecord.modalPrice.toLocaleString(
                                "en-IN"
                              )}
                          <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                            {" "}
                            /{priceUnit}
                          </span>
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-extrabold text-[#064E3B] dark:text-emerald-300">
                          {priceUnit === "kg"
                            ? `₹${rateLookup.primaryRecord.modalPrice.toLocaleString("en-IN")}/qtl`
                            : `₹${rateLookup.primaryRecord.pricePerKg.toFixed(2)}/kg`}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span>
                          {t.suggestionsHub.minMaxRangeLabel}: ₹
                          {priceUnit === "kg"
                            ? (rateLookup.primaryRecord.minPrice / 100).toFixed(2)
                            : rateLookup.primaryRecord.minPrice}
                          –₹
                          {priceUnit === "kg"
                            ? (rateLookup.primaryRecord.maxPrice / 100).toFixed(2)
                            : rateLookup.primaryRecord.maxPrice}
                          /{priceUnit}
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
                        {rateLookup.primaryRecord.variety && (
                          <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-300">
                            {rateLookup.primaryRecord.variety}
                          </span>
                        )}
                      </div>

                      {(() => {
                        const primaryMsp = lookupMspBenchmark(
                          rateLookup.parsed.crop,
                          {
                            variety: rateLookup.primaryRecord.variety,
                            marketModalPerQtl:
                              rateLookup.primaryRecord.modalPrice,
                          }
                        );
                        if (!primaryMsp) return null;
                        return (
                          <div
                            className={`mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold ring-1 ${
                              primaryMsp.isAboveOrEqual
                                ? "bg-emerald-500/12 text-emerald-800 ring-emerald-500/25 dark:text-emerald-300"
                                : "bg-amber-500/12 text-amber-800 ring-amber-500/25 dark:text-amber-300"
                            }`}
                          >
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {t.suggestionsHub.mspBenchmarkLabel}: ₹
                              {priceUnit === "kg"
                                ? `${primaryMsp.mspPerKg.toFixed(2)}/kg`
                                : `${primaryMsp.mspPerQtl.toLocaleString("en-IN")}/qtl`}{" "}
                              •{" "}
                              {primaryMsp.diffPerQtl !== undefined
                                ? primaryMsp.diffPerQtl > 0
                                  ? `+₹${
                                      priceUnit === "kg"
                                        ? primaryMsp.diffPerKg?.toFixed(2)
                                        : primaryMsp.diffPerQtl
                                    }/${priceUnit} ${t.suggestionsHub.aboveMsp}`
                                  : primaryMsp.diffPerQtl < 0
                                    ? `₹${
                                        priceUnit === "kg"
                                          ? Math.abs(
                                              primaryMsp.diffPerKg ?? 0
                                            ).toFixed(2)
                                          : Math.abs(primaryMsp.diffPerQtl)
                                      }/${priceUnit} ${t.suggestionsHub.belowMsp}`
                                    : t.suggestionsHub.atMsp
                                : primaryMsp.seasonLabel}
                            </span>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="glass-panel p-4 lg:col-span-7">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {t.suggestionsHub.nearbyMandisTitle}
                      </p>
                      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {rateLookup.nearbyMarkets.slice(0, 4).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-start justify-between gap-2 rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2 text-xs dark:border-white/[0.08] dark:bg-[#111820]"
                          >
                            <div className="min-w-0">
                              <p
                                title={m.market}
                                className="break-words font-bold leading-snug text-slate-900 dark:text-slate-100"
                              >
                                {m.market}
                              </p>
                              <p className="mt-0.5 break-words text-[10px] text-slate-500 dark:text-slate-400">
                                {m.district}
                                {m.distanceKm !== null
                                  ? ` • ${m.distanceKm} km`
                                  : ""}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                                ₹
                                {priceUnit === "kg"
                                  ? m.pricePerKg.toFixed(2)
                                  : m.modalPrice.toLocaleString("en-IN")}
                                /{priceUnit}
                              </p>
                              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                {priceUnit === "kg"
                                  ? `₹${m.modalPrice}/qtl`
                                  : `₹${m.pricePerKg.toFixed(2)}/kg`}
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

                {/* Discover Prices in Other Locations (Cross-Location Arbitrage Matrix) */}
                {(rateLookup.otherLocations?.length ?? 0) > 0 && (
                  <div className="glass-panel space-y-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-slate-50">
                          <ArrowUpDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span>{t.suggestionsHub.discoverOtherTitle}</span>
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {fmt(t.suggestionsHub.transportAllowanceNote, {
                            rate: rateLookup.transportRatePerKm || 2,
                          })}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            {
                              id: "best",
                              label:
                                language === "hi"
                                  ? "सर्वश्रेष्ठ मैच"
                                  : language === "bn"
                                    ? "সেরা পছন্দ"
                                    : "Best For You",
                            },
                            { id: "net", label: t.suggestionsHub.sortBestNet },
                            {
                              id: "modal",
                              label: t.suggestionsHub.sortHighestPrice,
                            },
                            { id: "nearest", label: t.suggestionsHub.sortNearest },
                          ] as const
                        ).map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setOtherSort(s.id)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              otherSort === s.id
                                ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                                : "border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/12 dark:bg-[#111820] dark:text-slate-300"
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}

                        <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 dark:border-white/12 dark:bg-[#111820]">
                          {(["qtl", "kg"] as const).map((unit) => (
                            <button
                              key={unit}
                              type="button"
                              onClick={() => setPriceUnit(unit)}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold transition-colors ${
                                priceUnit === unit
                                  ? "bg-teal-600 text-white"
                                  : "text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              ₹/{unit}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {topArbitrageHighlight && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/12 px-3.5 py-2 text-xs font-bold text-[#064E3B] dark:text-emerald-200">
                        <span className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                          <span>
                            {fmt(t.suggestionsHub.opportunityHighlight, {
                              crop: `${topArbitrageHighlight.variety} ${topArbitrageHighlight.commodity}`,
                              diffQtl: topArbitrageHighlight.priceDiffPerQtl,
                              diffKg: (
                                topArbitrageHighlight.priceDiffPerQtl / 100
                              ).toFixed(2),
                              market: topArbitrageHighlight.market,
                              km:
                                topArbitrageHighlight.distanceKm !== null
                                  ? `~${topArbitrageHighlight.distanceKm} km`
                                  : topArbitrageHighlight.state,
                            })}
                          </span>
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {otherLocationsSorted
                        .slice(0, showAllOtherLocations ? 24 : 9)
                        .map(
                          ({
                            record: m,
                            badge,
                            distanceKm,
                          }: {
                            record: (typeof otherLocationsSorted)[number]["record"];
                            badge: MandiRankBadge;
                            distanceKm: number | null;
                          }) => (
                        <div
                          key={`${m.id}-${m.variety}`}
                          className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3 [content-visibility:auto] [contain-intrinsic-size:auto_132px] dark:border-white/[0.12] dark:bg-[#111820]"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p
                                    title={m.market}
                                    className="break-words text-xs font-extrabold leading-snug text-slate-900 dark:text-slate-100"
                                  >
                                    {m.market}
                                  </p>
                                  {badge && (
                                    <span
                                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                                        badge === "Best Match"
                                          ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                                          : badge === "Best Net"
                                            ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                            : "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                                      }`}
                                    >
                                      {badge}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 break-words text-[11px] text-slate-500 dark:text-slate-400">
                                  {m.district}, {m.state}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                  m.priceDiffPerQtl > 0
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : m.priceDiffPerQtl < 0
                                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                      : "bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                                }`}
                              >
                                {m.priceDiffPerQtl >= 0 ? "+" : ""}₹
                                {priceUnit === "kg"
                                  ? (m.priceDiffPerQtl / 100).toFixed(2)
                                  : m.priceDiffPerQtl}
                                /{priceUnit}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-base font-black text-slate-900 dark:text-slate-50">
                                ₹
                                {priceUnit === "kg"
                                  ? m.pricePerKg.toFixed(2)
                                  : m.modalPrice.toLocaleString("en-IN")}
                                <span className="ml-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                  /{priceUnit}
                                </span>
                              </span>
                              <span className="rounded-full bg-teal-500/12 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-300">
                                {m.variety}
                              </span>
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              <span>
                                {distanceKm !== null
                                  ? `~${distanceKm} km`
                                  : m.arrivalDate}
                              </span>
                              <span>
                                {t.suggestionsHub.estNetLabel}:{" "}
                                <strong
                                  className={
                                    m.estNetGainPerQtl >= 0
                                      ? "text-emerald-700 dark:text-emerald-300"
                                      : "text-rose-600 dark:text-rose-400"
                                  }
                                >
                                  {m.estNetGainPerQtl >= 0 ? "+" : ""}₹
                                  {m.estNetGainPerQtl}/qtl
                                </strong>
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setMarketPrefill({
                                crop: m.commodity,
                                variety: m.variety,
                                market: m.market,
                                district: m.district,
                                state: m.state,
                                modalPriceQtl: m.modalPrice,
                                yieldPerAcre: unifiedMetrics.yieldQtlPerAcre,
                                inputCostPerAcre:
                                  unifiedMetrics.inputCostPerAcre,
                                transportCost:
                                  m.distanceKm !== null
                                    ? Math.round(
                                        m.distanceKm *
                                          (rateLookup.transportRatePerKm || 2) *
                                          unifiedMetrics.yieldQtlPerAcre
                                      )
                                    : undefined,
                              });
                              void fetchMandiPrices(
                                {
                                  state: m.state,
                                  district: m.district,
                                  commodity: m.commodity,
                                  market: m.market,
                                },
                                true,
                                true
                              );
                              setActiveTab("market");
                            }}
                            className="inline-flex min-h-[32px] w-full items-center justify-center gap-1 rounded-xl border border-emerald-600/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-[#064E3B] transition-colors hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
                          >
                            <span>{t.suggestionsHub.calculateProfitCta}</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                    {!showAllOtherLocations && otherLocationsSorted.length > 9 && (
                      <button
                        type="button"
                        onClick={() => setShowAllOtherLocations(true)}
                        className="mt-2.5 inline-flex min-h-[36px] w-full items-center justify-center rounded-xl border border-emerald-950/12 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-emerald-300 dark:hover:bg-white/[0.08]"
                      >
                        {language === "hi"
                          ? `और ${Math.min(24, otherLocationsSorted.length) - 9} मंडी देखें`
                          : language === "bn"
                            ? `আরও ${Math.min(24, otherLocationsSorted.length) - 9}টি বাজার দেখুন`
                            : `Show ${Math.min(24, otherLocationsSorted.length) - 9} more markets`}
                      </button>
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
                      setMarketPrefill({
                        crop:
                          rateLookup.primaryRecord?.commodity ||
                          rateLookup.parsed.crop,
                        variety: rateLookup.primaryRecord?.variety,
                        market: rateLookup.primaryRecord?.market,
                        district: districtTarget,
                        state: stateTarget,
                        modalPriceQtl: rateLookup.primaryRecord?.modalPrice,
                      });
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

                {unifiedMetrics.isVarietyEstimate ? (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-teal-400/40 bg-teal-50/80 px-3 py-2 text-xs font-medium text-teal-900 dark:border-teal-500/25 dark:bg-teal-950/35 dark:text-teal-200">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-300" />
                    <span>
                      {fmt(t.suggestionsHub.varietyEstimateNote, {
                        variety: unifiedMetrics.selectedVariety || "",
                        crop: selectedCropName,
                      })}
                    </span>
                  </div>
                ) : (
                  !marketStats.hasExactLive && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50/80 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-200">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                      <span>
                        {fmt(t.suggestionsHub.noLiveMandiNote, {
                          crop: selectedCropName,
                        })}
                      </span>
                    </div>
                  )
                )}

                {/* Primary Mandi Metrics */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="glass-panel p-3.5 sm:col-span-1">
                    <p className="break-words text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {marketStats.hasExactLive && marketStats.best
                        ? `${marketStats.best.commodity}${
                            marketStats.best.variety
                              ? ` • ${marketStats.best.variety}`
                              : ""
                          }`
                        : unifiedMetrics.selectedVariety
                          ? `${selectedCropName} • ${unifiedMetrics.selectedVariety}`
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
                        ? `₹${spreadKg}/kg`
                        : `₹${marketStats.spreadQtl.toLocaleString("en-IN")}/qtl`}
                    </p>
                    <p
                      title={
                        marketStats.best
                          ? `${marketStats.best.market}, ${marketStats.best.state}`
                          : `${location.city}, ${location.state}`
                      }
                      className="mt-0.5 break-words text-[11px] font-medium leading-snug text-slate-600 dark:text-slate-300"
                    >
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
                      {unifiedMetrics.yieldQtlPerAcre}{" "}
                      {t.common.quintals.toLowerCase()} /{" "}
                      {t.common.acreShort}
                    </p>
                  </div>
                </div>

                {mspBenchmark && (
                  <div
                    className={`mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ring-1 ${
                      mspBenchmark.isAboveOrEqual
                        ? "bg-emerald-500/12 text-emerald-800 ring-emerald-500/25 dark:text-emerald-300"
                        : "bg-amber-500/12 text-amber-800 ring-amber-500/25 dark:text-amber-300"
                    }`}
                  >
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {t.suggestionsHub.mspBenchmarkLabel}: ₹
                      {priceUnit === "kg"
                        ? `${mspBenchmark.mspPerKg.toFixed(2)}/kg`
                        : `${mspBenchmark.mspPerQtl.toLocaleString("en-IN")}/qtl`}{" "}
                      •{" "}
                      {mspBenchmark.diffPerQtl !== undefined
                        ? mspBenchmark.diffPerQtl > 0
                          ? `+₹${
                              priceUnit === "kg"
                                ? mspBenchmark.diffPerKg?.toFixed(2)
                                : mspBenchmark.diffPerQtl
                            }/${priceUnit} ${t.suggestionsHub.aboveMsp}`
                          : mspBenchmark.diffPerQtl < 0
                            ? `₹${
                                priceUnit === "kg"
                                  ? Math.abs(mspBenchmark.diffPerKg ?? 0).toFixed(2)
                                  : Math.abs(mspBenchmark.diffPerQtl)
                              }/${priceUnit} ${t.suggestionsHub.belowMsp}`
                            : t.suggestionsHub.atMsp
                        : mspBenchmark.seasonLabel}
                    </span>
                  </div>
                )}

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
                        threshold: `${marketStats.transportThresholdQtl}/qtl (₹${marketStats.transportThresholdKg}/kg)`,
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
                  onClick={() => {
                    setMarketPrefill({
                      crop:
                        unifiedMetrics.bestMarket?.commodity ||
                        canonicalCropName,
                      variety:
                        unifiedMetrics.bestMarket?.variety ||
                        unifiedMetrics.selectedVariety ||
                        undefined,
                      market: unifiedMetrics.bestMarket?.market,
                      district: unifiedMetrics.bestMarket?.district,
                      state: unifiedMetrics.bestMarket?.state,
                      modalPriceQtl: unifiedMetrics.modalPerQtl,
                      yieldPerAcre: unifiedMetrics.yieldQtlPerAcre,
                      inputCostPerAcre: unifiedMetrics.inputCostPerAcre,
                    });
                    setActiveTab("market");
                  }}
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
                      {effectiveShelfLife}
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

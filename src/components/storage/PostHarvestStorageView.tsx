"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Clock,
  Crosshair,
  Droplets,
  ExternalLink,
  IndianRupee,
  Landmark,
  Loader2,
  MapPin,
  Navigation,
  PackageCheck,
  RefreshCw,
  Scale,
  Search,
  Snowflake,
  Sparkles,
  Thermometer,
  TrendingUp,
  Truck,
  Warehouse,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import {
  LeafSproutFlourish,
  WheatStalkFlourish,
} from "@/components/common/BotanicalAccents";
import { TranslateResultBanner } from "@/components/common/TranslateResultBanner";
import { SmartAutocompleteInput } from "@/components/SmartAutocompleteInput";
import { useApp } from "@/context/AppContext";
import { getFacilityStatusDisplay } from "@/lib/cold-storage-status";
import { sortColdStoragesByDistance } from "@/lib/dsa/geoRanking";
import {
  cachedGeocodeSearch,
  cachedReverseGeocode,
} from "@/lib/geocodeClient";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { getTargetLanguageLabel, VERDICT_LABELS } from "@/lib/language";
import { getLocationSuggestions } from "@/lib/searchCatalog";
import type {
  ColdStorageFacility,
  MandiPriceRecord,
  MandiPricesResponse,
  MarketAdviceResult,
  StorageAccessType,
} from "@/lib/types";

const CROP_PRESETS: { value: string; labelKey: string; defaultPrice: number }[] = [
  { value: "Potato", labelKey: "storage.cropsPotato", defaultPrice: 1500 },
  { value: "Onion", labelKey: "storage.cropsOnion", defaultPrice: 2400 },
  { value: "Tomato", labelKey: "storage.cropsTomato", defaultPrice: 2100 },
  { value: "Rice", labelKey: "storage.cropsRice", defaultPrice: 3200 },
  { value: "Wheat", labelKey: "storage.cropsWheat", defaultPrice: 2450 },
  { value: "Mango", labelKey: "storage.cropsMango", defaultPrice: 4200 },
  { value: "Cauliflower", labelKey: "storage.cropsCauliflower", defaultPrice: 1800 },
  { value: "Apple", labelKey: "storage.cropsApple", defaultPrice: 6500 },
];

const QUICK_CITY_HUBS = [
  {
    id: "siliguri",
    labelKey: "storage.quickCitySiliguri",
    city: "Siliguri",
    state: "West Bengal",
    lat: 26.7271,
    lon: 88.3953,
  },
  {
    id: "patna",
    labelKey: "storage.quickCityPatna",
    city: "Patna",
    state: "Bihar",
    lat: 25.5941,
    lon: 85.1376,
  },
  {
    id: "kolkata",
    labelKey: "storage.quickCityKolkata",
    city: "Kolkata",
    state: "West Bengal",
    lat: 22.5726,
    lon: 88.3639,
  },
] as const;

const STORAGE_ACCESS_OPTIONS: {
  value: StorageAccessType;
  labelKey: string;
}[] = [
  { value: "None", labelKey: "storage.accessNone" },
  { value: "Farm Shed", labelKey: "storage.accessShed" },
  { value: "Cold Storage", labelKey: "storage.accessCold" },
];

type SchemeTabId = "midh" | "aif" | "pmksy" | "enam";

const ColdStorageMap = dynamic(() => import("./ColdStorageMap"), {
  ssr: false,
  loading: () => (
    <div className="shimmer-skeleton flex h-[380px] w-full items-center justify-center rounded-2xl border border-emerald-900/10 md:h-[460px]" />
  ),
});

export function PostHarvestStorageView() {
  const { t, language, location, weather, mandiData, showToast, showError } =
    useApp();

  // Form state for Sell Now vs Store
  const [selectedCrop, setSelectedCrop] = useState<string>("Potato");
  const [customCrop, setCustomCrop] = useState<string>("");
  const [quantityQuintals, setQuantityQuintals] = useState<number>(25);
  const [currentPrice, setCurrentPrice] = useState<number>(1500);
  const [priceEditedManually, setPriceEditedManually] = useState<boolean>(false);
  const [storageAccess, setStorageAccess] =
    useState<StorageAccessType>("Cold Storage");

  // AI Market Advice state
  const [adviceLoading, setAdviceLoading] = useState<boolean>(false);
  const [adviceError, setAdviceError] = useState<string | null>(null);
  const [adviceResult, setAdviceResult] = useState<MarketAdviceResult | null>(
    null
  );
  const [translatingAdvice, setTranslatingAdvice] = useState<boolean>(false);

  // Nearby Cold Storage state
  const [facilities, setFacilities] = useState<ColdStorageFacility[]>([]);
  const [facilitiesLoading, setFacilitiesLoading] = useState<boolean>(false);
  const [facilitiesError, setFacilitiesError] = useState<string | null>(null);
  const [searchRadiusKm, setSearchRadiusKm] = useState<number>(75);
  const [pinOverride, setPinOverride] = useState<{
    lat: number;
    lon: number;
    areaLabel?: string;
    city?: string;
    state?: string;
    mode: "gps" | "manual" | "city";
  } | null>(null);
  const [citySearchQuery, setCitySearchQuery] = useState<string>("");
  const [citySearching, setCitySearching] = useState<boolean>(false);
  const [gpsLocating, setGpsLocating] = useState<boolean>(true);
  const [gpsResolved, setGpsResolved] = useState<boolean>(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [fallbackMapsUrl, setFallbackMapsUrl] = useState<string | null>(null);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(
    null
  );
  const facilityCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const watchIdRef = useRef<number | null>(null);
  const watchTimerRef = useRef<number | null>(null);

  const clearActiveGpsWatch = useCallback(() => {
    if (watchTimerRef.current !== null) {
      window.clearTimeout(watchTimerRef.current);
      watchTimerRef.current = null;
    }
    if (
      watchIdRef.current !== null &&
      typeof navigator !== "undefined" &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearActiveGpsWatch();
    };
  }, [clearActiveGpsWatch]);

  const activeLat = pinOverride?.lat ?? location.lat;
  const activeLon = pinOverride?.lon ?? location.lon;
  const activePinMode = pinOverride?.mode ?? "app";

  // State Mandi Comparison state
  const [cropMandiRecords, setCropMandiRecords] = useState<MandiPriceRecord[]>(
    []
  );
  const [mandiCompareLoading, setMandiCompareLoading] =
    useState<boolean>(false);
  const [transportCostPerQtl, setTransportCostPerQtl] = useState<number>(110);

  // Schemes collapsible / tabbed state
  const [schemesOpen, setSchemesOpen] = useState<boolean>(true);
  const [activeSchemeTab, setActiveSchemeTab] = useState<SchemeTabId>("midh");

  const effectiveCrop = customCrop.trim() || selectedCrop;
  const activeState = location.state || "West Bengal";
  const activeCity = location.city || "Siliguri";
  const queryCity = pinOverride?.city || activeCity;
  const queryState = pinOverride?.state || activeState;

  // Match price from global Mandi feed or crop-specific state feed
  const matchedMandiRecord = useMemo(() => {
    const q = effectiveCrop.toLowerCase();
    const fromCropFeed = cropMandiRecords.find((r) =>
      r.commodity.toLowerCase().includes(q)
    );
    if (fromCropFeed) return fromCropFeed;

    const fromGlobal = (mandiData?.records ?? []).find((r) =>
      r.commodity.toLowerCase().includes(q)
    );
    return fromGlobal ?? null;
  }, [cropMandiRecords, effectiveCrop, mandiData?.records]);

  const displayedPrice =
    !priceEditedManually && matchedMandiRecord
      ? matchedMandiRecord.modalPrice
      : currentPrice;

  // Fetch nearby Cold Storages via Ola Maps / Overpass + Nominatim pipeline
  const loadColdStorages = useCallback(
    async (signal?: AbortSignal) => {
      setFacilities([]);
      setSelectedFacilityId(null);
      setFacilitiesLoading(true);
      setFacilitiesError(null);
      try {
        const params = new URLSearchParams({
          lat: String(activeLat),
          lon: String(activeLon),
          radiusKm: String(searchRadiusKm),
          city: queryCity,
          state: queryState,
          _t: String(Date.now()),
        });
        const res = await fetch(`/api/cold-storage?${params.toString()}`, {
          cache: "no-store",
          signal,
        });
        const data = (await res.json().catch(() => ({}))) as {
          facilities?: ColdStorageFacility[];
          searchRadiusKm?: number;
          fallbackMapsUrl?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Failed to load nearby cold storages.");
        }
        const rawFacilities = Array.isArray(data.facilities)
          ? data.facilities
          : [];
        setFacilities(
          sortColdStoragesByDistance(rawFacilities, activeLat, activeLon)
        );
        if (typeof data.fallbackMapsUrl === "string") {
          setFallbackMapsUrl(data.fallbackMapsUrl);
        }
        setSelectedFacilityId(null);
      } catch (err) {
        if (
          (err instanceof DOMException && err.name === "AbortError") ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        setFacilitiesError(
          err instanceof Error
            ? err.message
            : "Unable to query nearby cold storages."
        );
      } finally {
        if (!signal?.aborted) {
          setFacilitiesLoading(false);
        }
      }
    },
    [activeLat, activeLon, queryCity, queryState, searchRadiusKm]
  );

  const reverseGeocodeArea = useCallback(
    async (lat: number, lon: number, mode: "gps" | "manual") => {
      try {
        const top = await cachedReverseGeocode(lat, lon);
        if (!top) return;
        const cleanArea =
          [top.name, top.state].filter(Boolean).join(", ") || top.label;
        if (cleanArea) {
          setPinOverride((prev) =>
            prev &&
            prev.mode === mode &&
            Math.abs(prev.lat - lat) < 0.0005 &&
            Math.abs(prev.lon - lon) < 0.0005
              ? { ...prev, areaLabel: cleanArea }
              : prev
          );
        }
      } catch {
        // Keep clean fallback label
      }
    },
    []
  );

  const startLiveGpsLock = useCallback(
    (options?: { silent?: boolean }) => {
      const silent = Boolean(options?.silent);
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setGpsLocating(false);
        setGpsResolved(true);
        setGpsNotice(t.storage.gpsUnavailable);
        if (!silent) {
          showError(t.storage.gpsUnavailable);
        }
        return;
      }

      clearActiveGpsWatch();
      setFacilities([]);
      setFallbackMapsUrl(null);
      setSelectedFacilityId(null);
      setGpsLocating(true);
      setGpsNotice(null);

      let bestReading: { lat: number; lon: number; accuracy: number } | null =
        null;
      let windowElapsed = false;
      let settled = false;

      const finalizeWatch = (reading: {
        lat: number;
        lon: number;
        accuracy: number;
      }) => {
        if (settled) return;
        settled = true;
        clearActiveGpsWatch();
        setPinOverride({
          lat: reading.lat,
          lon: reading.lon,
          mode: "gps",
        });
        setGpsLocating(false);
        setGpsResolved(true);
        void reverseGeocodeArea(reading.lat, reading.lon, "gps");
        if (!silent) {
          showToast(t.storage.liveLocationLabel, "success");
        }
      };

      watchTimerRef.current = window.setTimeout(() => {
        windowElapsed = true;
        if (bestReading) {
          finalizeWatch(bestReading);
        }
      }, 8000);

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          if (settled) return;
          const acc = Number.isFinite(pos.coords.accuracy)
            ? pos.coords.accuracy
            : 9999;
          const candidate = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracy: acc,
          };

          if (!bestReading || acc < bestReading.accuracy) {
            bestReading = candidate;
          }

          if (acc <= 35 || windowElapsed) {
            finalizeWatch(bestReading);
          }
        },
        () => {
          if (settled) return;
          if (bestReading) {
            finalizeWatch(bestReading);
            return;
          }
          settled = true;
          clearActiveGpsWatch();
          setGpsLocating(false);
          setGpsResolved(true);
          setGpsNotice(t.storage.gpsPermissionDenied);
          if (!silent) {
            showToast(t.storage.gpsPermissionDenied, "info");
          }
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    },
    [
      clearActiveGpsWatch,
      reverseGeocodeArea,
      showError,
      showToast,
      t.storage.gpsPermissionDenied,
      t.storage.gpsUnavailable,
      t.storage.liveLocationLabel,
    ]
  );

  // Auto-acquire live GPS immediately on mount (before querying cold storages)
  const autoGpsStartedRef = useRef(false);
  useEffect(() => {
    if (autoGpsStartedRef.current) return;
    autoGpsStartedRef.current = true;
    const timer = window.setTimeout(() => {
      startLiveGpsLock({ silent: true });
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [startLiveGpsLock]);

  const handleMoveUserLocation = useCallback(
    (lat: number, lon: number) => {
      clearActiveGpsWatch();
      setFacilities([]);
      setFallbackMapsUrl(null);
      setSelectedFacilityId(null);
      setGpsLocating(false);
      setGpsResolved(true);
      setGpsNotice(null);
      setPinOverride({ lat, lon, mode: "manual" });
      void reverseGeocodeArea(lat, lon, "manual");
    },
    [clearActiveGpsWatch, reverseGeocodeArea]
  );

  const searchCityByQuery = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q || citySearching) return;

    setCitySearching(true);
    setGpsNotice(null);
    try {
      const results = await cachedGeocodeSearch(q);
      const match = results[0];
      if (
        !match ||
        typeof match.lat !== "number" ||
        typeof match.lon !== "number"
      ) {
        showError(t.storage.cityNotFound);
        return;
      }

      clearActiveGpsWatch();
      setFacilities([]);
      setFallbackMapsUrl(null);
      setSelectedFacilityId(null);
      setGpsLocating(false);
      setGpsResolved(true);

      const cityName = match.name || q;
      const stateName = match.state || "";
      const areaLabel = [cityName, stateName].filter(Boolean).join(", ");

      setPinOverride({
        lat: match.lat,
        lon: match.lon,
        areaLabel: cityName,
        city: cityName,
        state: stateName || activeState,
        mode: "city",
      });
      showToast(
        t("storage.showingCityBadge", { city: areaLabel || cityName }),
        "success"
      );
    } catch {
      showError(t.storage.cityNotFound);
    } finally {
      setCitySearching(false);
    }
  };

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await searchCityByQuery(citySearchQuery);
  };

  const handleSelectFacilityFromMap = useCallback((facilityId: string | null) => {
    setSelectedFacilityId(facilityId);
    if (facilityId) {
      facilityCardRefs.current[facilityId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, []);

  useEffect(() => {
    if (!gpsResolved) return;
    const controller = new AbortController();
    const run = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      await loadColdStorages(controller.signal);
    };
    void run();
    return () => {
      controller.abort();
    };
  }, [gpsResolved, loadColdStorages]);

  // Fetch top 3-5 Mandis in user's state for selected crop
  const loadCropMandis = useCallback(
    async (signal?: AbortSignal) => {
      setMandiCompareLoading(true);
      try {
        const params = new URLSearchParams();
        if (activeState && (location.country || "IN").toUpperCase() === "IN") {
          params.set("state", activeState);
        }
        params.set("commodity", effectiveCrop);

        const res = await fetch(`/api/mandi-prices?${params.toString()}`, {
          cache: "no-store",
          signal,
        });
        const data = (await res.json().catch(() => ({}))) as MandiPricesResponse;
        if (res.ok && Array.isArray(data.records)) {
          const cropLower = effectiveCrop.toLowerCase();
          const exactMatches = data.records.filter((r) =>
            r.commodity.toLowerCase().includes(cropLower)
          );
          const pool = exactMatches.length > 0 ? exactMatches : data.records;
          // Deduplicate by market name
          const uniqueByMarket: MandiPriceRecord[] = [];
          const seenMarkets = new Set<string>();
          for (const rec of pool) {
            const mKey = `${rec.market.toLowerCase()}|${rec.state.toLowerCase()}`;
            if (!seenMarkets.has(mKey)) {
              seenMarkets.add(mKey);
              uniqueByMarket.push(rec);
            }
            if (uniqueByMarket.length >= 5) break;
          }
          setCropMandiRecords(uniqueByMarket);
        } else {
          setCropMandiRecords([]);
        }
      } catch (err) {
        if (
          (err instanceof DOMException && err.name === "AbortError") ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        setCropMandiRecords([]);
      } finally {
        if (!signal?.aborted) {
          setMandiCompareLoading(false);
        }
      }
    },
    [activeState, effectiveCrop, location.country]
  );

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      await loadCropMandis(controller.signal);
    };
    void run();
    return () => {
      controller.abort();
    };
  }, [loadCropMandis]);

  const rankedMandis = useMemo(() => {
    const qty = Math.max(1, quantityQuintals || 1);
    const transport = Math.max(0, transportCostPerQtl || 0);
    return cropMandiRecords
      .map((rec) => {
        const gross = Math.round(rec.modalPrice * qty);
        const transportTotal = Math.round(transport * qty);
        const netTakeHome = gross - transportTotal;
        return {
          record: rec,
          gross,
          transportTotal,
          netTakeHome,
        };
      })
      .sort((a, b) => b.netTakeHome - a.netTakeHome);
  }, [cropMandiRecords, quantityQuintals, transportCostPerQtl]);

  const handleSelectCropPreset = (presetValue: string, defaultPrice: number) => {
    setSelectedCrop(presetValue);
    setCustomCrop("");
    setPriceEditedManually(false);
    setCurrentPrice(defaultPrice);
  };

  const handleAnalyzeMarket = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAdviceLoading(true);
    setAdviceError(null);
    try {
      const weatherSummary = weather
        ? `${weather.condition}, ${weather.currentTemp}°C, ${weather.humidity}% humidity, ${weather.rainRiskPercent}% 24h rain risk`
        : "Normal seasonal weather";

      const res = await fetch("/api/market-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: {
            crop: effectiveCrop,
            quantityQuintals: Math.max(1, quantityQuintals || 1),
            currentPricePerQuintal: Math.max(1, displayedPrice || 1000),
            storageAccess,
          },
          locationName:
            location.label ||
            [location.city, location.state].filter(Boolean).join(", "),
          weatherSummary,
          language: getTargetLanguageLabel(language),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as MarketAdviceResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate market advice.");
      }

      setAdviceResult(data);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to reach Post-Harvest Market Advisor.";
      setAdviceError(msg);
      showError(msg);
    } finally {
      setAdviceLoading(false);
    }
  };

  const handleTranslateAdvice = async () => {
    if (!adviceResult || translatingAdvice) return;
    setTranslatingAdvice(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "market-advice",
          payload: adviceResult,
          language: getTargetLanguageLabel(language),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as MarketAdviceResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Translation failed.");
      }
      setAdviceResult(data);
      showToast(
        t("chat.translatedSuccess", { lang: LANGUAGE_LABELS[language].native }),
        "success"
      );
    } catch (err) {
      showError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslatingAdvice(false);
    }
  };

  const googleMapsSearchUrl =
    fallbackMapsUrl ||
    `https://www.google.com/maps/search/${encodeURIComponent(
      `cold storage near ${queryCity} ${queryState}`
    )}`;

  const verdictBadgeStyle =
    adviceResult?.verdict === "Sell Now"
      ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
      : adviceResult?.verdict === "Hold in Cold Storage"
        ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
        : "bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800";

  const schemeItems: {
    id: SchemeTabId;
    title: string;
    badge: string;
    desc: string;
    bullets: string[];
  }[] = [
    {
      id: "midh",
      title: t.storage.schemeMidhTitle,
      badge: t.storage.schemeMidhBadge,
      desc: t.storage.schemeMidhDesc,
      bullets: t.storage.schemeMidhBullets.split("|"),
    },
    {
      id: "aif",
      title: t.storage.schemeAifTitle,
      badge: t.storage.schemeAifBadge,
      desc: t.storage.schemeAifDesc,
      bullets: t.storage.schemeAifBullets.split("|"),
    },
    {
      id: "pmksy",
      title: t.storage.schemePmksyTitle,
      badge: t.storage.schemePmksyBadge,
      desc: t.storage.schemePmksyDesc,
      bullets: t.storage.schemePmksyBullets.split("|"),
    },
    {
      id: "enam",
      title: t.storage.schemeEnamTitle,
      badge: t.storage.schemeEnamBadge,
      desc: t.storage.schemeEnamDesc,
      bullets: t.storage.schemeEnamSteps.split("|"),
    },
  ];

  const activeScheme =
    schemeItems.find((s) => s.id === activeSchemeTab) ?? schemeItems[0];

  return (
    <div className="space-y-6">
      <BackButton />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#064E3B] dark:text-emerald-300">
            {t.storage.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.storage.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white px-3 py-1 text-xs font-bold text-[#064E3B] shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300">
          <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
          {location.label || `${activeCity}, ${activeState}`}
        </span>
      </div>

      {/* Section 1: Sell Now vs Store AI Recommendation Engine */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <form
          onSubmit={handleAnalyzeMarket}
          className="agri-glass-card min-w-0 space-y-4 p-5 md:col-span-5"
        >
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
              <Sparkles className="h-5 w-5 text-[#D97706]" />
              {t.storage.engineTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.storage.engineSubtitle}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.storage.cropLabel}
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CROP_PRESETS.map((crop) => {
                const active =
                  !customCrop.trim() && selectedCrop === crop.value;
                return (
                  <button
                    key={crop.value}
                    type="button"
                    onClick={() =>
                      handleSelectCropPreset(crop.value, crop.defaultPrice)
                    }
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "border-[#064E3B] bg-[#064E3B] text-white dark:border-emerald-600 dark:bg-emerald-600"
                        : "border-emerald-900/15 bg-[#ECEFE7] text-[#064E3B] hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-300 dark:hover:bg-[#1B2A24]"
                    }`}
                  >
                    {t(crop.labelKey)}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={customCrop}
              onChange={(e) => {
                setCustomCrop(e.target.value);
                setPriceEditedManually(false);
              }}
              placeholder={t.storage.customCropPlaceholder}
              className="mt-2.5 w-full rounded-xl border border-emerald-900/15 bg-[#ECEFE7] px-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="storage-qty"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {t.storage.quantityLabel}
              </label>
              <input
                id="storage-qty"
                type="number"
                min={1}
                max={10000}
                value={quantityQuintals}
                onChange={(e) =>
                  setQuantityQuintals(Math.max(1, Number(e.target.value) || 1))
                }
                className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#ECEFE7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
              />
            </div>

            <div>
              <label
                htmlFor="storage-price"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {t.storage.currentPriceLabel}
              </label>
              <input
                id="storage-price"
                type="number"
                min={100}
                step={50}
                value={displayedPrice}
                onChange={(e) => {
                  setPriceEditedManually(true);
                  setCurrentPrice(Math.max(0, Number(e.target.value) || 0));
                }}
                className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#ECEFE7] px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:focus:border-[#10B981]"
              />
              {!priceEditedManually && matchedMandiRecord && (
                <p className="mt-1 text-[11px] font-medium text-[#10B981]">
                  {t("storage.autoFilledHint", {
                    market: matchedMandiRecord.market,
                  })}
                </p>
              )}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.storage.storageAccessLabel}
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {STORAGE_ACCESS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStorageAccess(opt.value)}
                  className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                    storageAccess === opt.value
                      ? "border-[#064E3B] bg-[#064E3B] text-white dark:border-emerald-600 dark:bg-emerald-600"
                      : "border-emerald-900/15 bg-[#ECEFE7] text-slate-700 hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-slate-300 dark:hover:bg-[#1B2A24]"
                  }`}
                >
                  {t(opt.labelKey)}
                </button>
              ))}
            </div>
          </div>

          {adviceError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-200 dark:ring-red-800"
            >
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                {adviceError}
              </span>
              <button
                type="button"
                onClick={() => void handleAnalyzeMarket()}
                className="inline-flex items-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                <RefreshCw className="h-3 w-3" />
                {t.common.retry}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={adviceLoading}
            className="inline-flex w-full min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] px-3 py-3 text-sm font-bold text-white shadow-sm transition-[transform,opacity,background-color,border-color,color] duration-200 ease-[var(--ease-buttery)] hover:-translate-y-0.5 hover:bg-[#043b2d] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {adviceLoading ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            ) : (
              <Scale className="h-4 w-4 shrink-0 text-[#10B981]" />
            )}
            <span className="min-w-0 truncate">
              {adviceLoading ? t.storage.analyzingBtn : t.storage.analyzeBtn}
            </span>
          </button>
        </form>

        <div className="min-w-0 md:col-span-7">
          {adviceLoading ? (
            <div className="agri-glass-card space-y-4 p-6">
              <div className="shimmer-skeleton h-7 w-1/3 rounded-lg" />
              <div className="shimmer-skeleton h-12 w-full rounded-xl" />
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="shimmer-skeleton h-32 rounded-xl" />
                <div className="shimmer-skeleton h-32 rounded-xl" />
              </div>
              <div className="shimmer-skeleton h-28 w-full rounded-xl" />
            </div>
          ) : adviceResult ? (
            <div className="agri-glass-card animate-fade-slide-up space-y-4 p-5 sm:p-6">
              {(adviceResult.language ?? "en") !== language && (
                <TranslateResultBanner
                  sourceLanguage={adviceResult.language ?? "en"}
                  targetLanguage={language}
                  translating={translatingAdvice}
                  onTranslate={() => void handleTranslateAdvice()}
                  subject="report"
                />
              )}

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${verdictBadgeStyle}`}
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      {VERDICT_LABELS[language][adviceResult.verdict] ??
                        adviceResult.verdict}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {adviceResult.input.crop} •{" "}
                      {adviceResult.input.quantityQuintals}{" "}
                      {t.common.quintalShort}
                    </span>
                  </div>
                  <p className="mt-2.5 text-base font-extrabold text-slate-900 dark:text-slate-100">
                    {adviceResult.headline}
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-right dark:bg-emerald-950/70">
                  <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t.storage.confidenceLabel}
                  </p>
                  <p className="text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
                    {adviceResult.confidence}%
                  </p>
                </div>
              </div>

              {/* Reasoning Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-900/10 bg-[#ECEFE7] p-3.5 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#064E3B] dark:text-emerald-300">
                    <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
                    {t.storage.seasonalTrendLabel}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {adviceResult.reasoning.seasonalTrend}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-900/10 bg-[#ECEFE7] p-3.5 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#D97706] dark:text-amber-300">
                    <Clock className="h-3.5 w-3.5" />
                    {t.storage.perishabilityLabel}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {adviceResult.reasoning.perishabilityRisk}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-900/10 bg-[#ECEFE7] p-3.5 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-sky-700 dark:text-sky-300">
                    <CloudSun className="h-3.5 w-3.5" />
                    {t.storage.weatherImpactLabel}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {adviceResult.reasoning.weatherImpact}
                  </p>
                </div>
              </div>

              {/* Profit Estimator: Sell Now vs Store */}
              <div className="rounded-xl border border-emerald-900/10 bg-[#ECEFE7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                  <IndianRupee className="h-3.5 w-3.5 text-[#10B981]" />
                  {t.storage.profitComparisonTitle}
                </h3>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200 dark:bg-[#131E1A] dark:ring-slate-700">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t.storage.sellNowLabel}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-slate-100">
                      ₹
                      {adviceResult.profitComparison.sellNowNet.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.storage.sellNowNetLabel} (₹
                      {adviceResult.input.currentPricePerQuintal.toLocaleString(
                        "en-IN"
                      )}
                      /{t.common.quintalShort})
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50/60 p-3.5 ring-1 ring-emerald-200 dark:bg-emerald-950/35 dark:ring-emerald-800">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                        {t("storage.storeLabel", {
                          period: adviceResult.profitComparison.storedPeriodLabel,
                        })}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                          adviceResult.profitComparison.netDifference >= 0
                            ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                            : "bg-red-100 text-[#DC2626] dark:bg-red-950/60 dark:text-red-300"
                        }`}
                      >
                        {adviceResult.profitComparison.netDifference >= 0
                          ? "+"
                          : "-"}
                        ₹
                        {Math.abs(
                          adviceResult.profitComparison.netDifference
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-1 text-2xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                      ₹
                      {adviceResult.profitComparison.projectedStoredNet.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                    <div className="mt-2 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                      <p>
                        {t.storage.projectedPriceLabel}: ₹
                        {adviceResult.profitComparison.projectedStoredPricePerQuintal.toLocaleString(
                          "en-IN"
                        )}
                        /{t.common.quintalShort}
                      </p>
                      <p>
                        {t.storage.storageCostLabel}: ₹
                        {adviceResult.profitComparison.storageCostEstimate.toLocaleString(
                          "en-IN"
                        )}{" "}
                        • {t.storage.shrinkageLabel}:{" "}
                        {adviceResult.profitComparison.shrinkageLossPercent}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ideal Storage Conditions */}
              <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/40 p-4 dark:border-emerald-400/15 dark:bg-emerald-950/25">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                  <Snowflake className="h-3.5 w-3.5 text-[#10B981]" />
                  {t.storage.idealConditionsTitle}
                </h3>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-lg bg-white p-2.5 ring-1 ring-emerald-900/10 dark:bg-[#131E1A] dark:ring-emerald-400/15">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <Thermometer className="h-3 w-3 text-[#D97706]" />
                      {t.storage.tempLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-slate-100">
                      {adviceResult.storageConditions.temperatureC}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 ring-1 ring-emerald-900/10 dark:bg-[#131E1A] dark:ring-emerald-400/15">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <Droplets className="h-3 w-3 text-blue-500" />
                      {t.storage.humidityLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-slate-100">
                      {adviceResult.storageConditions.relativeHumidityPercent}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 ring-1 ring-emerald-900/10 dark:bg-[#131E1A] dark:ring-emerald-400/15">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <Clock className="h-3 w-3 text-[#10B981]" />
                      {t.storage.shelfLifeLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-slate-100">
                      {adviceResult.storageConditions.maxShelfLife}
                    </p>
                  </div>
                </div>
                {adviceResult.storageConditions.tips.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {adviceResult.storageConditions.tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="agri-glass-card relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden border-2 border-dashed border-emerald-900/15 p-8 text-center dark:border-white/15">
              <WheatStalkFlourish className="absolute -bottom-3 -right-3 h-32 w-28 text-amber-600 opacity-10 dark:text-amber-400 dark:opacity-10" />
              <div className="flex h-14 w-14 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-emerald-50 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
                <Warehouse className="h-7 w-7 text-[#10B981]" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
                {t.storage.emptyStateTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {t.storage.emptyStateDesc}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Interactive Cold Storage Map & Nearby Facility List */}
      <section className="agri-glass-card relative overflow-hidden p-4 sm:p-6">
        <LeafSproutFlourish className="absolute -bottom-3 -right-3 h-28 w-28 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
                  <Snowflake className="h-5 w-5 text-[#10B981]" />
                  {t.storage.finderTitle}
                </h2>
                {gpsResolved ? (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      activePinMode === "gps"
                        ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800"
                        : activePinMode === "city"
                          ? "bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800"
                          : activePinMode === "manual"
                            ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
                            : "bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        activePinMode === "gps"
                          ? "animate-pulse bg-[#10B981]"
                          : activePinMode === "manual"
                            ? "bg-[#D97706]"
                            : "bg-sky-500"
                      }`}
                    />
                    {activePinMode === "gps"
                      ? pinOverride?.areaLabel || t.storage.liveLocationLabel
                      : activePinMode === "city"
                        ? t("storage.showingCityBadge", {
                            city: pinOverride?.areaLabel || queryCity,
                          })
                        : activePinMode === "manual"
                          ? pinOverride?.areaLabel || t.storage.customPinBadge
                          : t.storage.approxLocationBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                    <Loader2 className="h-3 w-3 animate-spin text-[#10B981]" />
                    {t.storage.detectingLiveLocation}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {!gpsResolved
                  ? t.storage.detectingLiveLocationDesc
                  : `${t("storage.finderSubtitle", {
                      radius: searchRadiusKm,
                      location:
                        activePinMode === "app"
                          ? `${activeCity}, ${activeState}`
                          : activePinMode === "city"
                            ? [pinOverride?.areaLabel || queryCity, queryState]
                                .filter(Boolean)
                                .join(", ")
                            : pinOverride?.areaLabel || t.storage.liveLocationLabel,
                    })} • ${t.storage.dragOrTapHint}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* City / Mandi Search Bar */}
              <form
                onSubmit={(e) => void handleCitySearch(e)}
                className="flex w-full items-center gap-1 rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] p-0.5 focus-within:border-[#064E3B] focus-within:ring-2 focus-within:ring-[#10B981]/20 dark:border-emerald-400/20 dark:focus-within:border-[#10B981] sm:w-auto"
              >
                <SmartAutocompleteInput
                  value={citySearchQuery}
                  onChange={setCitySearchQuery}
                  onSelectSuggestion={(item) =>
                    void searchCityByQuery(
                      [item.value, item.state].filter(Boolean).join(", ")
                    )
                  }
                  getSuggestions={(q) => getLocationSuggestions(q, 8)}
                  placeholder={t.storage.citySearchPlaceholder}
                  ariaLabel={t.storage.citySearchPlaceholder}
                  leftIcon={<Search className="h-3.5 w-3.5 text-slate-400" />}
                  onEnterKey={() => void searchCityByQuery(citySearchQuery)}
                  className="min-w-0 flex-1 sm:w-48"
                  inputClassName="bg-transparent py-1 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 focus:outline-none dark:placeholder:text-slate-500 sm:text-xs"
                />
                <button
                  type="submit"
                  disabled={!citySearchQuery.trim() || citySearching}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#043b2d] disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  {citySearching && <Loader2 className="h-3 w-3 animate-spin" />}
                  {citySearching ? t.storage.searchingCity : t.storage.searchCityBtn}
                </button>
              </form>

              {/* Selectable Radius Pill Bar: 50 km | 75 km | 100 km */}
              <div
                className="flex items-center rounded-xl border border-emerald-900/15 bg-[#ECEFE7] p-0.5 dark:border-emerald-400/15 dark:bg-[#0D1512]"
                role="group"
                aria-label={t.storage.radiusLabel}
              >
                <span className="hidden px-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 sm:inline">
                  {t.storage.radiusLabel}
                </span>
                {[50, 75, 100].map((km) => {
                  const active = searchRadiusKm === km;
                  return (
                    <button
                      key={km}
                      type="button"
                      onClick={() => setSearchRadiusKm(km)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        active
                          ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                          : "text-slate-600 hover:bg-emerald-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {km} {t.storage.kmUnit}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={gpsLocating}
                onClick={() => {
                  setCitySearchQuery("");
                  startLiveGpsLock({ silent: false });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-200 transition hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800 dark:hover:bg-emerald-950"
              >
                {gpsLocating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#10B981]" />
                ) : (
                  <Crosshair className="h-3.5 w-3.5 text-[#10B981]" />
                )}
                {gpsLocating
                  ? t.storage.gpsLocating
                  : activePinMode === "city" || activePinMode === "manual"
                    ? t.storage.backToLiveGps
                    : t.storage.useLiveGps}
              </button>

              {gpsResolved && !facilitiesLoading && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                  {t("storage.facilitiesFound", {
                    count: facilities.length,
                    radius: searchRadiusKm,
                  })}
                </span>
              )}

              <button
                type="button"
                disabled={!gpsResolved || facilitiesLoading}
                onClick={() => void loadColdStorages()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-[#ECEFE7] px-3 py-1.5 text-xs font-bold text-[#064E3B] transition hover:bg-emerald-50 active:scale-[0.97] disabled:opacity-50 dark:border-white/15 dark:bg-slate-900/60 dark:text-emerald-300 dark:hover:bg-slate-800/80"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${facilitiesLoading ? "animate-spin" : ""}`}
                />
                {t.storage.refreshFacilities}
              </button>
            </div>
          </div>

          {/* Clickable Quick City Hub Chips (horizontal snap-scroll on mobile) */}
          <div className="mt-3 flex snap-x items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="shrink-0 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t.storage.quickCitiesLabel}
            </span>
            <button
              type="button"
              disabled={gpsLocating}
              onClick={() => {
                setCitySearchQuery("");
                startLiveGpsLock({ silent: false });
              }}
              className={`inline-flex min-h-[34px] shrink-0 snap-start items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
                activePinMode === "gps"
                  ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500/85"
                  : "border border-emerald-950/10 bg-white/65 text-[#064E3B] hover:bg-emerald-50 dark:border-white/10 dark:bg-slate-900/50 dark:text-emerald-300 dark:hover:bg-slate-800/70"
              }`}
            >
              <Crosshair className="h-3 w-3" />
              {t.storage.quickLiveGps}
            </button>
            {QUICK_CITY_HUBS.map((hub) => {
              const isCurrentHub =
                activePinMode === "city" &&
                (pinOverride?.city || "").toLowerCase() ===
                  hub.city.toLowerCase();
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => {
                    clearActiveGpsWatch();
                    setFacilities([]);
                    setFallbackMapsUrl(null);
                    setSelectedFacilityId(null);
                    setGpsLocating(false);
                    setGpsResolved(true);
                    setGpsNotice(null);
                    setCitySearchQuery(hub.city);
                    setPinOverride({
                      lat: hub.lat,
                      lon: hub.lon,
                      areaLabel: hub.city,
                      city: hub.city,
                      state: hub.state,
                      mode: "city",
                    });
                    showToast(
                      t("storage.showingCityBadge", {
                        city: `${hub.city}, ${hub.state}`,
                      }),
                      "success"
                    );
                  }}
                  className={`inline-flex min-h-[34px] shrink-0 snap-start items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
                    isCurrentHub
                      ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500/85"
                      : "border border-emerald-950/10 bg-white/65 text-slate-700 hover:bg-emerald-50 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <MapPin className="h-3 w-3 text-[#10B981]" />
                  {t(hub.labelKey)}
                </button>
              );
            })}
          </div>

          {gpsNotice && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-800">
              {gpsNotice}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Interactive Leaflet Map (waits for initial live GPS lock or fallback) */}
            <div className="min-w-0 md:col-span-7">
              {!gpsResolved ? (
                <div className="glass-panel flex h-[380px] w-full flex-col items-center justify-center p-6 text-center md:h-[460px]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                    <Loader2 className="h-6 w-6 animate-spin text-[#10B981]" />
                  </div>
                  <p className="mt-3 text-sm font-extrabold text-[#064E3B] dark:text-emerald-300">
                    {t.storage.detectingLiveLocation}
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                    {t.storage.detectingLiveLocationDesc}
                  </p>
                </div>
              ) : (
                <ColdStorageMap
                  userLat={activeLat}
                  userLon={activeLon}
                  pinMode={activePinMode}
                  locationLabel={
                    activePinMode === "app"
                      ? location.label || `${activeCity}, ${activeState}`
                      : pinOverride?.areaLabel || t.storage.liveLocationLabel
                  }
                  facilities={facilities}
                  selectedFacilityId={selectedFacilityId}
                  onSelectFacility={handleSelectFacilityFromMap}
                  onMoveUserLocation={handleMoveUserLocation}
                />
              )}
            </div>

            {/* Facility List + Status Badges + Google Maps Fallback */}
            <div className="flex min-w-0 flex-col gap-3 md:col-span-5">
              {facilitiesError && (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-800">
                  {facilitiesError}
                </p>
              )}

              {!gpsResolved || facilitiesLoading ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-emerald-950/10 bg-white/60 p-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/50"
                    >
                      <div className="shimmer-skeleton h-3 w-1/2 rounded" />
                      <div className="shimmer-skeleton mt-2 h-4 w-3/4 rounded" />
                      <div className="shimmer-skeleton mt-2 h-3 w-1/3 rounded" />
                    </div>
                  ))}
                </div>
              ) : facilities.length === 0 ? (
                <p className="rounded-xl border border-dashed border-emerald-900/15 bg-[#ECEFE7] p-5 text-center text-xs leading-relaxed text-slate-500 dark:border-emerald-400/15 dark:bg-[#0D1512]/70 dark:text-slate-400">
                  {t("storage.noOverpassResults", { radius: searchRadiusKm })}
                </p>
              ) : (
                <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1 md:max-h-[400px]">
                  {facilities.map((fac) => {
                    const isSelected = selectedFacilityId === fac.id;
                    const categoryLabel =
                      fac.category === "Cold Storage"
                        ? t.storage.catColdStorage
                        : fac.category === "Warehouse"
                          ? t.storage.catWarehouse
                          : t.storage.catAgroHub;
                    const statusInfo = getFacilityStatusDisplay(fac, t);

                    return (
                      <div
                        key={fac.id}
                        ref={(el) => {
                          facilityCardRefs.current[fac.id] = el;
                        }}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedFacilityId(fac.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedFacilityId(fac.id);
                          }
                        }}
                        className={`flex cursor-pointer flex-col justify-between gap-2.5 rounded-xl border p-3.5 transition-colors duration-200 [content-visibility:auto] [contain-intrinsic-size:auto_118px] ${
                          isSelected
                            ? "border-[#D97706] bg-amber-50/50 ring-2 ring-[#D97706]/30 dark:border-amber-500 dark:bg-amber-950/30"
                            : "border-emerald-900/10 bg-[#ECEFE7] hover:bg-white dark:border-emerald-400/15 dark:bg-[#0D1512]/70 dark:hover:bg-[#192822]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                              <Building2 className="h-3 w-3 text-[#10B981]" />
                              {categoryLabel}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${statusInfo.badgeClassName}`}
                            >
                              {statusInfo.label}
                            </span>
                            <span className="text-[11px] font-bold text-[#D97706] dark:text-amber-400">
                              {t("storage.kmAway", { km: fac.distanceKm })}
                            </span>
                          </div>
                          <p className="mt-1.5 truncate text-sm font-extrabold text-slate-900 dark:text-slate-100">
                            {fac.name}
                          </p>
                          {fac.address && (
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {fac.address}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {statusInfo.showCheckHoursLink ? (
                            <a
                              href={fac.googleMapsSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 underline-offset-2 hover:underline dark:text-sky-300"
                            >
                              {t.storage.checkOnGoogleMaps}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span />
                          )}

                          <a
                            href={fac.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] transition hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-[#131E1A] dark:text-emerald-300 dark:hover:bg-[#1B2A24]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#10B981]" />
                            {t.storage.getDirections}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <a
                href={googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
              >
                <Navigation className="h-4 w-4 text-[#10B981] dark:text-white" />
                {facilities.length > 0
                  ? t.storage.searchMoreGoogleMaps
                  : t("storage.searchGoogleMaps", { city: queryCity })}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Mandi Comparison & Net Profit Calculator */}
      <section className="agri-glass-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
                <Truck className="h-5 w-5 text-[#D97706]" />
                {t.storage.mandiCompareTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t("storage.mandiCompareSubtitle", {
                  state: activeState,
                  crop: effectiveCrop,
                })}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-900/10 bg-[#ECEFE7] p-3 dark:border-emerald-400/15 dark:bg-[#0D1512]/70">
            <label
              htmlFor="transport-cost-input"
              className="text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {t.storage.transportCostLabel}
            </label>
            <input
              id="transport-cost-input"
              type="number"
              min={0}
              step={10}
              value={transportCostPerQtl}
              onChange={(e) =>
                setTransportCostPerQtl(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-28 rounded-xl border border-emerald-900/15 bg-white px-3 py-1.5 text-right text-sm font-bold text-[#064E3B] focus:border-[#064E3B] focus:outline-none dark:border-emerald-400/20 dark:bg-[#131E1A] dark:text-emerald-300"
            />
          </div>

          {mandiCompareLoading ? (
            <div className="mt-4 space-y-2.5">
              <div className="shimmer-skeleton h-12 w-full rounded-xl" />
              <div className="shimmer-skeleton h-12 w-full rounded-xl" />
              <div className="shimmer-skeleton h-12 w-full rounded-xl" />
            </div>
          ) : rankedMandis.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-emerald-900/15 bg-[#ECEFE7] p-5 text-center text-xs text-slate-500 dark:border-emerald-400/15 dark:bg-[#0D1512]/70 dark:text-slate-400">
              {t("storage.noMandiMatches", { crop: effectiveCrop })}
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-2">{t.storage.colMarket}</th>
                    <th className="py-2 pr-2 text-right">
                      {t.storage.colModalRate}
                    </th>
                    <th className="py-2 pr-2 text-right">
                      {t.storage.colTransport}
                    </th>
                    <th className="py-2 text-right">
                      {t.storage.colNetTakeHome}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rankedMandis.map((row, idx) => {
                    const isBest = idx === 0;
                    return (
                      <tr
                        key={row.record.id}
                        className={
                          isBest
                            ? "bg-emerald-50/70 dark:bg-emerald-950/35"
                            : ""
                        }
                      >
                        <td className="py-3 pr-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {row.record.market}
                            </span>
                            {isBest && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-emerald-600">
                                <Award className="h-3 w-3 text-amber-300" />
                                {t.storage.bestMarketBadge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {row.record.commodity} •{" "}
                            {row.record.district
                              ? `${row.record.district}, `
                              : ""}
                            {row.record.state}
                          </p>
                        </td>
                        <td className="py-3 pr-2 text-right font-semibold text-slate-700 dark:text-slate-300">
                          ₹{row.record.modalPrice.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 pr-2 text-right text-xs font-semibold text-[#D97706] dark:text-amber-400">
                          -₹{row.transportTotal.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 text-right font-extrabold text-[#064E3B] dark:text-emerald-300">
                          ₹{row.netTakeHome.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
      </section>

      {/* Section 4: Government Schemes & e-NAM Quick Guide */}
      <section className="agri-glass-card p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setSchemesOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
              <Landmark className="h-5 w-5 text-[#10B981]" />
              {t.storage.schemesTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {t.storage.schemesSubtitle}
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
            {schemesOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {schemesOpen && (
          <div className="mt-4">
            <div className="flex flex-wrap gap-2">
              {schemeItems.map((scheme) => {
                const active = scheme.id === activeSchemeTab;
                return (
                  <button
                    key={scheme.id}
                    type="button"
                    onClick={() => setActiveSchemeTab(scheme.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? "border-[#064E3B] bg-[#064E3B] text-white dark:border-emerald-600 dark:bg-emerald-600"
                        : "border-emerald-900/15 bg-[#ECEFE7] text-[#064E3B] hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-300 dark:hover:bg-[#1B2A24]"
                    }`}
                  >
                    <span>{scheme.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-emerald-900/10 bg-[#ECEFE7] p-4 dark:border-emerald-400/15 dark:bg-[#0D1512]/70 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  {activeScheme.title}
                </h3>
                <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-[#064E3B] dark:bg-emerald-950/80 dark:text-emerald-300">
                  {activeScheme.badge}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {activeScheme.desc}
              </p>
              <ul className="mt-3 space-y-1.5">
                {activeScheme.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

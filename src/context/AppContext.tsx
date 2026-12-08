"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { TRANSLATIONS, type Translations } from "@/lib/i18n";
import {
  ALL_INDIA_STATES_AND_UTS,
  normalizeIndianStateName,
} from "@/lib/india-states";
import { createClient } from "@/lib/supabase/client";
import type {
  ChatMessage,
  CropAdvisorResult,
  DiagnosisReport,
  FarmProfile,
  GeoLocationOption,
  GlobalLocation,
  Language,
  MandiPricesResponse,
  NavTab,
  SoilType,
  TreatmentPlan,
  WeatherResponse,
} from "@/lib/types";

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  farmLocation?: string;
  farmLat?: number | null;
  farmLon?: number | null;
}

export interface MandiFilters {
  state: string;
  district?: string;
  commodity: string;
  market: string;
}

const LOCATION_STORAGE_KEY = "agrismart_global_location_v1";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const DEFAULT_GLOBAL_LOCATION: GlobalLocation = {
  city: "Siliguri",
  state: "West Bengal",
  lat: 26.7271,
  lon: 88.3953,
  country: "IN",
  label: "Siliguri, West Bengal, IN",
};

const DEFAULT_PROFILE: FarmProfile = {
  fullName: "",
  farmName: "My Farm",
  farmLocation: "",
  farmLat: null,
  farmLon: null,
  preferredLanguage: "en",
  acreage: 2,
  primaryCrop: "Wheat",
  cropStage: "Vegetative",
  soilType: "Alluvial Loam",
};

const CITY_TO_STATE: Record<string, string> = {
  siliguri: "West Bengal",
  kolkata: "West Bengal",
  nadia: "West Bengal",
  krishnanagar: "West Bengal",
  jalpaiguri: "West Bengal",
  darjeeling: "West Bengal",
  patna: "Bihar",
  muzaffarpur: "Bihar",
  purnia: "Bihar",
  gaya: "Bihar",
  karnal: "Haryana",
  ludhiana: "Punjab",
  amritsar: "Punjab",
  nashik: "Maharashtra",
  pune: "Maharashtra",
  mumbai: "Maharashtra",
  indore: "Madhya Pradesh",
  bhopal: "Madhya Pradesh",
  thanjavur: "Tamil Nadu",
  chennai: "Tamil Nadu",
  lucknow: "Uttar Pradesh",
  agra: "Uttar Pradesh",
  jaipur: "Rajasthan",
};

export function inferStateFromLocation(locationStr: string): string {
  const lower = locationStr.toLowerCase();
  for (const [city, state] of Object.entries(CITY_TO_STATE)) {
    if (lower.includes(city)) return state;
  }
  const direct = normalizeIndianStateName(locationStr);
  if (
    direct &&
    ALL_INDIA_STATES_AND_UTS.some(
      (st) => st.toLowerCase() === direct.toLowerCase()
    )
  ) {
    return direct;
  }
  for (const st of ALL_INDIA_STATES_AND_UTS) {
    if (lower.includes(st.toLowerCase())) return st;
  }
  return "";
}

interface ProfileRow {
  id: string;
  full_name: string;
  farm_name: string;
  farm_location: string;
  preferred_language: Language;
  acreage: number;
  primary_crop: string;
  crop_stage: string;
  soil_type: SoilType;
}

interface ScanHistoryRow {
  id: string;
  user_id: string;
  crop_name: string;
  disease_detected: string;
  confidence: number;
  severity: "Low" | "Moderate" | "Critical";
  is_healthy: boolean;
  summary: string;
  symptoms: string[];
  treatment_plan: TreatmentPlan;
  image_data_url: string;
  created_at: string;
}

interface ChatMessageRow {
  id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  context_tag: string | null;
  created_at: string;
}

export interface ToastNotification {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface AppContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  authUser: AuthUser | null;
  displayName: string;
  setInitialAuthUser: (user: AuthUser) => void;
  toast: ToastNotification | null;
  toastError: string | null;
  showToast: (message: string, type?: ToastNotification["type"]) => void;
  showError: (message: string) => void;
  clearError: () => void;
  signOut: () => Promise<void>;
  // Single source of truth for global location
  location: GlobalLocation;
  locationReady: boolean;
  selectLocation: (loc: GeoLocationOption) => Promise<void>;
  detectCurrentLocation: () => void;
  gpsDetecting: boolean;
  // Weather
  weather: WeatherResponse | null;
  weatherLoading: boolean;
  weatherError: string | null;
  refreshWeather: () => Promise<void>;
  // Profile
  farmProfile: FarmProfile;
  profileLoading: boolean;
  profileError: string | null;
  refreshProfile: (force?: boolean) => Promise<void>;
  updateFarmProfile: (profile: FarmProfile) => Promise<boolean>;
  // Scan History
  savedScans: DiagnosisReport[];
  scansLoading: boolean;
  scansError: string | null;
  refreshScans: (force?: boolean) => Promise<void>;
  saveScan: (report: DiagnosisReport) => Promise<boolean>;
  deleteScan: (id: string) => Promise<void>;
  // Mandi Market
  mandiData: MandiPricesResponse | null;
  mandiLoading: boolean;
  mandiError: string | null;
  mandiFilters: MandiFilters;
  fetchMandiPrices: (filters?: MandiFilters, force?: boolean) => Promise<void>;
  // Crop Advisor
  latestCropPlan: CropAdvisorResult | null;
  setLatestCropPlan: (plan: CropAdvisorResult | null) => void;
  // Chat
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  chatLoadError: string | null;
  refreshChatHistory: (force?: boolean) => Promise<void>;
  chatSending: boolean;
  chatError: string | null;
  sendChatMessage: (text: string, contextTag?: string) => Promise<void>;
  retryLastChatMessage: () => Promise<void>;
  clearChatHistory: () => Promise<void>;
  askFollowUpInChat: (report: DiagnosisReport) => void;
  // Inspection
  inspectedScan: DiagnosisReport | null;
  setInspectedScan: (scan: DiagnosisReport | null) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === "AbortError") ||
    (err instanceof Error && err.name === "AbortError")
  );
}

function mapProfileRow(
  row: ProfileRow,
  fallbackFullName?: string,
  fallbackLocation?: string,
  fallbackLat?: number | null,
  fallbackLon?: number | null
): FarmProfile {
  return {
    fullName: row.full_name?.trim() || fallbackFullName || "",
    farmName: row.farm_name || "My Farm",
    farmLocation: row.farm_location?.trim() || fallbackLocation || "",
    farmLat: fallbackLat ?? null,
    farmLon: fallbackLon ?? null,
    preferredLanguage:
      row.preferred_language === "hi" || row.preferred_language === "bn"
        ? row.preferred_language
        : "en",
    acreage: Number(row.acreage) || 2,
    primaryCrop: row.primary_crop || "Wheat",
    cropStage: row.crop_stage || "Vegetative",
    soilType: row.soil_type || "Alluvial Loam",
  };
}

function mapScanRow(row: ScanHistoryRow): DiagnosisReport {
  const plan = (row.treatment_plan ?? {
    organicTreatment: [],
    chemicalTreatment: { steps: [], caution: "" },
    preventionSteps: [],
  }) as TreatmentPlan & { conditionType?: DiagnosisReport["conditionType"] };
  return {
    id: row.id,
    timestamp: row.created_at,
    imageDataUrl: row.image_data_url || "",
    isPlant: true,
    cropName: row.crop_name,
    conditionType:
      plan.conditionType ??
      (row.is_healthy ? "Healthy" : "Fungal/Bacterial/Viral Disease"),
    diseaseName: row.disease_detected,
    confidence: row.confidence,
    severity: row.severity,
    isHealthy: row.is_healthy,
    summary: row.summary,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    organicTreatment: Array.isArray(plan.organicTreatment)
      ? plan.organicTreatment
      : [],
    chemicalTreatment: plan.chemicalTreatment ?? { steps: [], caution: "" },
    preventionSteps: Array.isArray(plan.preventionSteps)
      ? plan.preventionSteps
      : [],
  };
}

function mapChatRow(row: ChatMessageRow): ChatMessage {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    timestamp: row.created_at,
    contextTag: row.context_tag ?? undefined,
  };
}

function saveLocationToLocalStorage(loc: GlobalLocation) {
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // Ignore storage errors
  }
}

function readLocationFromLocalStorage(): GlobalLocation | null {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GlobalLocation>;
    if (
      parsed.city &&
      typeof parsed.lat === "number" &&
      typeof parsed.lon === "number"
    ) {
      return {
        city: parsed.city,
        state: parsed.state || inferStateFromLocation(parsed.city),
        lat: parsed.lat,
        lon: parsed.lon,
        country: parsed.country || "IN",
        label:
          parsed.label ||
          [parsed.city, parsed.state, parsed.country || "IN"]
            .filter(Boolean)
            .join(", "),
      };
    }
  } catch {
    // Ignore
  }
  return null;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [language, setLanguageState] = useState<Language>("en");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Unified Global Location
  const [location, setLocation] = useState<GlobalLocation>(
    DEFAULT_GLOBAL_LOCATION
  );
  const [locationReady, setLocationReady] = useState(false);
  const [gpsDetecting, setGpsDetecting] = useState(false);

  // Profile state
  const [farmProfile, setFarmProfile] = useState<FarmProfile>(DEFAULT_PROFILE);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Scans state
  const [savedScans, setSavedScans] = useState<DiagnosisReport[]>([]);
  const [scansLoading, setScansLoading] = useState(false);
  const [scansError, setScansError] = useState<string | null>(null);

  // Weather state
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Mandi state
  const [mandiData, setMandiData] = useState<MandiPricesResponse | null>(null);
  const [mandiLoading, setMandiLoading] = useState(false);
  const [mandiError, setMandiError] = useState<string | null>(null);
  const [mandiFilters, setMandiFilters] = useState<MandiFilters>({
    state: DEFAULT_GLOBAL_LOCATION.state,
    district: DEFAULT_GLOBAL_LOCATION.city,
    commodity: "",
    market: "",
  });

  // Crop advisor & inspection
  const [latestCropPlan, setLatestCropPlan] =
    useState<CropAdvisorResult | null>(null);
  const [inspectedScan, setInspectedScan] = useState<DiagnosisReport | null>(
    null
  );

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatLoadError, setChatLoadError] = useState<string | null>(null);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [pendingRetryChat, setPendingRetryChat] = useState<{
    message: string;
    historySnapshot: { role: "user" | "assistant"; content: string }[];
  } | null>(null);

  // Cache timestamps & refs
  const authConfirmedRef = useRef<string | null>(null);
  const profileFetchedAtRef = useRef<number | null>(null);
  const scansFetchedAtRef = useRef<number | null>(null);
  const chatFetchedAtRef = useRef<number | null>(null);
  const mandiFetchedAtRef = useRef<number | null>(null);
  const mandiFilterKeyRef = useRef<string>("");
  const mandiFiltersRef = useRef<MandiFilters>(mandiFilters);
  const profileRef = useRef<FarmProfile>(DEFAULT_PROFILE);
  const locationInitializedForUserRef = useRef<string | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastNotification["type"] = "info") => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      const next: ToastNotification = {
        id: `${Date.now()}`,
        type,
        message,
      };
      setToast(next);
      toastTimerRef.current = window.setTimeout(() => {
        setToast((curr) => (curr?.id === next.id ? null : curr));
      }, type === "error" ? 6500 : 3800);
    },
    []
  );

  const showError = useCallback(
    (message: string) => {
      showToast(message, "error");
    },
    [showToast]
  );

  const clearError = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  const setInitialAuthUser = useCallback((user: AuthUser) => {
    setAuthUser((prev) => {
      if (prev?.id === user.id) return prev;
      return user;
    });
    if (user.fullName || user.farmLocation || user.farmLat) {
      setFarmProfile((prev) => {
        const next = {
          ...prev,
          fullName: prev.fullName || user.fullName || "",
          farmLocation: prev.farmLocation || user.farmLocation || "",
          farmLat: prev.farmLat ?? user.farmLat ?? null,
          farmLon: prev.farmLon ?? user.farmLon ?? null,
        };
        profileRef.current = next;
        return next;
      });
    }
  }, []);

  const ensureAuthSession = useCallback(async (): Promise<boolean> => {
    if (!authUser) return false;
    if (authConfirmedRef.current === authUser.id) return true;
    const supabase = createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      router.push("/login");
      return false;
    }
    authConfirmedRef.current = user.id;
    return true;
  }, [authUser, router]);

  const isFresh = (timestamp: number | null) =>
    timestamp !== null && Date.now() - timestamp < CACHE_TTL_MS;

  const loadProfile = useCallback(
    async (force = false, signal?: AbortSignal): Promise<FarmProfile | null> => {
      if (!authUser) return null;
      if (!force && isFresh(profileFetchedAtRef.current)) {
        return profileRef.current;
      }

      const ok = await ensureAuthSession();
      if (!ok || signal?.aborted) return null;

      setProfileLoading(true);
      setProfileError(null);
      try {
        const res = await fetch("/api/profile", {
          cache: "no-store",
          signal,
        });
        const json = (await res.json().catch(() => ({}))) as {
          profile?: ProfileRow;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load farm profile.");
        }
        if (json.profile) {
          const mapped = mapProfileRow(
            json.profile,
            authUser.fullName,
            authUser.farmLocation,
            authUser.farmLat,
            authUser.farmLon
          );
          profileRef.current = mapped;
          setFarmProfile(mapped);
          setLanguageState(mapped.preferredLanguage);
          profileFetchedAtRef.current = Date.now();
          return mapped;
        }
        return profileRef.current;
      } catch (err) {
        if (isAbortError(err)) return null;
        const msg =
          err instanceof Error ? err.message : "Failed to load farm profile.";
        setProfileError(msg);
        showError(msg);
        return null;
      } finally {
        if (!signal?.aborted) setProfileLoading(false);
      }
    },
    [authUser, ensureAuthSession, showError]
  );

  // Initialize unified Global Location once user signs in / mounts
  useEffect(() => {
    if (!authUser || locationInitializedForUserRef.current === authUser.id) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const initLocation = async () => {
      // 1) Check localStorage first for instant hydration, then verify/override with Supabase profile
      const localSaved = readLocationFromLocalStorage();
      if (localSaved) {
        setLocation(localSaved);
      }

      const profile = await loadProfile(false, signal);
      if (signal.aborted) return;

      const savedLabel =
        profile?.farmLocation?.trim() || authUser.farmLocation?.trim() || "";
      const savedLat = profile?.farmLat ?? authUser.farmLat ?? null;
      const savedLon = profile?.farmLon ?? authUser.farmLon ?? null;

      if (savedLabel && savedLat !== null && savedLon !== null) {
        const parts = savedLabel.split(",").map((s) => s.trim());
        const resolved: GlobalLocation = {
          city: parts[0] || savedLabel,
          state: normalizeIndianStateName(
            parts[1] || inferStateFromLocation(savedLabel)
          ),
          country: parts[2] || "IN",
          lat: savedLat,
          lon: savedLon,
          label: savedLabel,
        };
        locationInitializedForUserRef.current = authUser.id;
        saveLocationToLocalStorage(resolved);
        setLocation(resolved);
        setLocationReady(true);
        return;
      }

      if (savedLabel) {
        const geoRes = await fetch(
          `/api/geocode?q=${encodeURIComponent(savedLabel)}`,
          { cache: "no-store", signal }
        ).catch(() => null);
        if (signal.aborted) return;
        const geoJson = geoRes?.ok
          ? ((await geoRes.json().catch(() => ({}))) as {
              results?: GeoLocationOption[];
            })
          : null;
        const top = geoJson?.results?.[0];
        if (top) {
          const resolved: GlobalLocation = {
            city: top.name,
            district: top.district || undefined,
            state: normalizeIndianStateName(
              top.state || inferStateFromLocation(top.label)
            ),
            country: top.country || "IN",
            lat: top.lat,
            lon: top.lon,
            label: top.label,
          };
          locationInitializedForUserRef.current = authUser.id;
          saveLocationToLocalStorage(resolved);
          setLocation(resolved);
          setLocationReady(true);
          return;
        }
      }

      if (localSaved) {
        locationInitializedForUserRef.current = authUser.id;
        setLocationReady(true);
        return;
      }

      // Tier 3: Instant IP fallback
      const ipRes = await fetch("/api/ip-location", {
        cache: "no-store",
        signal,
      }).catch(() => null);
      if (signal.aborted) return;
      const ipJson = ipRes?.ok
        ? ((await ipRes.json().catch(() => ({}))) as {
            city?: string;
            state?: string;
            country?: string;
            lat?: number;
            lon?: number;
            label?: string;
          })
        : null;

      const resolved: GlobalLocation =
        ipJson?.city &&
        typeof ipJson.lat === "number" &&
        typeof ipJson.lon === "number"
          ? {
              city: ipJson.city,
              state: ipJson.state || inferStateFromLocation(ipJson.city),
              country: ipJson.country || "IN",
              lat: ipJson.lat,
              lon: ipJson.lon,
              label:
                ipJson.label ||
                [ipJson.city, ipJson.state, ipJson.country || "IN"]
                  .filter(Boolean)
                  .join(", "),
            }
          : DEFAULT_GLOBAL_LOCATION;

      locationInitializedForUserRef.current = authUser.id;
      saveLocationToLocalStorage(resolved);
      setLocation(resolved);
      setLocationReady(true);
    };

    void initLocation();
    return () => {
      controller.abort();
    };
  }, [authUser, loadProfile]);

  const loadWeatherForCoords = useCallback(
    async (lat: number, lon: number, lang: Language, signal?: AbortSignal) => {
      const ok = await ensureAuthSession();
      if (!ok || signal?.aborted) return;

      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const res = await fetch(
          `/api/weather?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}&lang=${lang}`,
          { cache: "no-store", signal }
        );
        const data = (await res.json().catch(() => ({}))) as WeatherResponse & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch live weather.");
        }
        setWeather(data);
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error ? err.message : "Failed to fetch live weather.";
        setWeatherError(msg);
        showError(msg);
      } finally {
        if (!signal?.aborted) setWeatherLoading(false);
      }
    },
    [ensureAuthSession, showError]
  );

  // Auto-sync Weather & Spray Advisory whenever global location.lat / location.lon or language changes
  useEffect(() => {
    if (!authUser || !locationReady) return;
    const controller = new AbortController();
    const syncWeather = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      await loadWeatherForCoords(
        location.lat,
        location.lon,
        language,
        controller.signal
      );
    };
    void syncWeather();
    return () => {
      controller.abort();
    };
  }, [authUser, location.lat, location.lon, locationReady, language, loadWeatherForCoords]);

  const refreshWeather = useCallback(async () => {
    await loadWeatherForCoords(location.lat, location.lon, language);
  }, [language, loadWeatherForCoords, location.lat, location.lon]);

  const fetchMandiPrices = useCallback(
    async (
      filters?: MandiFilters,
      force = false,
      signal?: AbortSignal
    ) => {
      if (!authUser) return;
      const target = filters ?? mandiFiltersRef.current;
      const filterKey = `${target.state}|${target.district || ""}|${target.commodity}|${target.market}`;

      if (
        !force &&
        mandiFilterKeyRef.current === filterKey &&
        isFresh(mandiFetchedAtRef.current)
      ) {
        return;
      }

      const ok = await ensureAuthSession();
      if (!ok || signal?.aborted) return;

      mandiFiltersRef.current = target;
      setMandiFilters(target);
      setMandiLoading(true);
      setMandiError(null);
      try {
        const params = new URLSearchParams();
        if (target.state.trim()) params.set("state", target.state.trim());
        if (target.district?.trim())
          params.set("district", target.district.trim());
        if (target.commodity.trim())
          params.set("commodity", target.commodity.trim());
        if (target.market.trim()) params.set("market", target.market.trim());
        if (force) params.set("refresh", "1");

        const res = await fetch(`/api/mandi-prices?${params.toString()}`, {
          cache: "no-store",
          signal,
        });
        const json = (await res.json().catch(() => ({}))) as MandiPricesResponse & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load live mandi prices.");
        }
        setMandiData(json);
        mandiFetchedAtRef.current = Date.now();
        mandiFilterKeyRef.current = filterKey;
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to load live mandi prices.";
        setMandiError(msg);
        showError(msg);
      } finally {
        if (!signal?.aborted) setMandiLoading(false);
      }
    },
    [authUser, ensureAuthSession, showError]
  );

  // Auto-sync Mandi Market Prices whenever global location.state, location.district, or location.city changes
  useEffect(() => {
    if (!authUser || !locationReady) return;
    const controller = new AbortController();
    const syncMandi = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      const syncedFilters: MandiFilters = {
        state: normalizeIndianStateName(
          location.state || inferStateFromLocation(location.city)
        ),
        district: location.district || location.city,
        commodity: "",
        market: "",
      };
      await fetchMandiPrices(syncedFilters, false, controller.signal);
    };
    void syncMandi();
    return () => {
      controller.abort();
    };
  }, [
    authUser,
    location.state,
    location.district,
    location.city,
    locationReady,
    fetchMandiPrices,
  ]);

  const loadScans = useCallback(
    async (force = false, signal?: AbortSignal) => {
      if (!authUser) return;
      if (!force && isFresh(scansFetchedAtRef.current)) return;

      const ok = await ensureAuthSession();
      if (!ok || signal?.aborted) return;

      setScansLoading(true);
      setScansError(null);
      try {
        const res = await fetch("/api/scans", { cache: "no-store", signal });
        const json = (await res.json().catch(() => ({}))) as {
          scans?: ScanHistoryRow[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load scan history.");
        }
        setSavedScans((json.scans ?? []).map(mapScanRow));
        scansFetchedAtRef.current = Date.now();
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load scan history.";
        setScansError(msg);
        showError(`Scan history load failed: ${msg}`);
      } finally {
        if (!signal?.aborted) setScansLoading(false);
      }
    },
    [authUser, ensureAuthSession, showError]
  );

  const loadChatHistory = useCallback(
    async (force = false, signal?: AbortSignal) => {
      if (!authUser) return;
      if (!force && isFresh(chatFetchedAtRef.current)) return;

      const ok = await ensureAuthSession();
      if (!ok || signal?.aborted) return;

      setChatLoading(true);
      setChatLoadError(null);
      try {
        const res = await fetch("/api/chat-history", {
          cache: "no-store",
          signal,
        });
        const json = (await res.json().catch(() => ({}))) as {
          messages?: ChatMessageRow[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load chat history.");
        }
        setChatMessages((json.messages ?? []).map(mapChatRow));
        chatFetchedAtRef.current = Date.now();
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load chat history.";
        setChatLoadError(msg);
        showError(`Chat history load failed: ${msg}`);
      } finally {
        if (!signal?.aborted) setChatLoading(false);
      }
    },
    [authUser, ensureAuthSession, showError]
  );

  // Automatic tab-switch fetching for History & Chat with AbortController
  useEffect(() => {
    if (!authUser) return;
    const controller = new AbortController();
    const { signal } = controller;

    const activateTabData = async () => {
      if (activeTab === "history") {
        await Promise.all([
          loadProfile(false, signal),
          loadScans(false, signal),
        ]);
      } else if (activeTab === "chat") {
        await loadChatHistory(false, signal);
      }
    };

    void activateTabData();
    return () => {
      controller.abort();
    };
  }, [activeTab, authUser, loadChatHistory, loadProfile, loadScans]);

  const updateFarmProfile = useCallback(
    async (profile: FarmProfile): Promise<boolean> => {
      if (!authUser) return false;
      try {
        const supabase = createClient();
        const {
          data: { user: verifiedUser },
        } = await supabase.auth.getUser();
        if (!verifiedUser) {
          showError("Session expired. Please sign in again.");
          return false;
        }

        const cleanFullName = profile.fullName.trim();
        const cleanLocation = profile.farmLocation.trim();

        const [apiRes, authUpdate] = await Promise.all([
          fetch("/api/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...profile,
              fullName: cleanFullName,
              farmLocation: cleanLocation,
            }),
          }),
          supabase.auth.updateUser({
            data: {
              full_name: cleanFullName,
              farm_location: cleanLocation,
              farm_lat: profile.farmLat ?? null,
              farm_lon: profile.farmLon ?? null,
            },
          }),
        ]);

        const apiJson = (await apiRes.json().catch(() => ({}))) as {
          error?: string;
        };
        if (!apiRes.ok) {
          showError(
            `Failed to save profile: ${apiJson.error || apiRes.statusText}`
          );
          return false;
        }
        if (authUpdate.error) {
          showError(
            `Profile saved, but auth metadata update failed: ${authUpdate.error.message}`
          );
        }

        const updated: FarmProfile = {
          ...profile,
          fullName: cleanFullName,
          farmLocation: cleanLocation,
        };
        profileRef.current = updated;
        profileFetchedAtRef.current = Date.now();
        setFarmProfile(updated);
        setAuthUser((prev) =>
          prev
            ? {
                ...prev,
                fullName: cleanFullName,
                farmLocation: cleanLocation,
                farmLat: profile.farmLat ?? null,
                farmLon: profile.farmLon ?? null,
              }
            : prev
        );
        setLanguageState(profile.preferredLanguage);
        showToast("Farm profile saved to cloud", "success");
        return true;
      } catch (err) {
        showError(
          err instanceof Error ? err.message : "Failed to save profile."
        );
        return false;
      }
    },
    [authUser, showError, showToast]
  );

  const selectLocation = useCallback(
    async (loc: GeoLocationOption) => {
      const resolvedState = normalizeIndianStateName(
        loc.state || inferStateFromLocation(loc.label)
      );
      const nextGlobal: GlobalLocation = {
        city: loc.name,
        district: loc.district || undefined,
        state: resolvedState,
        lat: loc.lat,
        lon: loc.lon,
        country: loc.country || "IN",
        label: loc.label,
      };

      saveLocationToLocalStorage(nextGlobal);
      setLocation(nextGlobal);
      setLocationReady(true);

      const nextProfile: FarmProfile = {
        ...profileRef.current,
        farmLocation: loc.label,
        farmLat: loc.lat,
        farmLon: loc.lon,
      };
      profileRef.current = nextProfile;
      setFarmProfile(nextProfile);

      if (authUser) {
        void updateFarmProfile(nextProfile);
      }
      showToast(`Location synced to ${loc.label}`, "success");
    },
    [authUser, showToast, updateFarmProfile]
  );

  const detectCurrentLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      showToast(
        "Browser GPS is unavailable — please search your city above.",
        "info"
      );
      return;
    }

    setGpsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const res = await fetch(
            `/api/geocode?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}`,
            { cache: "no-store" }
          );
          const json = (await res.json().catch(() => ({}))) as {
            results?: GeoLocationOption[];
          };
          const resolved = json.results?.[0];
          if (resolved) {
            await selectLocation(resolved);
          } else {
            await selectLocation({
              name: "Current Location",
              state: "",
              country: "IN",
              lat,
              lon,
              label: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
            });
          }
        } catch {
          showToast(
            "GPS coordinates found, but city lookup failed. Try searching manually.",
            "info"
          );
        } finally {
          setGpsDetecting(false);
        }
      },
      () => {
        setGpsDetecting(false);
        showToast(
          "Location permission declined — you can search any city manually.",
          "info"
        );
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  }, [selectLocation, showToast]);

  const setLanguage = useCallback(
    (lang: Language) => {
      setLanguageState(lang);
      setFarmProfile((prev) => {
        const next = { ...prev, preferredLanguage: lang };
        profileRef.current = next;
        if (authUser) {
          void fetch("/api/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(next),
          });
        }
        return next;
      });
    },
    [authUser]
  );

  const saveScan = useCallback(
    async (report: DiagnosisReport): Promise<boolean> => {
      if (!authUser) return false;
      try {
        const ok = await ensureAuthSession();
        if (!ok) {
          showError("Authentication required to save scan.");
          return false;
        }

        const res = await fetch("/api/scans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(report),
        });
        const data = (await res.json().catch(() => ({}))) as {
          scan?: ScanHistoryRow;
          error?: string;
        };

        if (!res.ok) {
          showError(
            `Failed to save scan to Supabase: ${data.error || res.statusText}`
          );
          return false;
        }

        const savedItem = data.scan ? mapScanRow(data.scan) : report;
        setSavedScans((prev) => [
          savedItem,
          ...prev.filter((item) => item.id !== savedItem.id),
        ]);
        scansFetchedAtRef.current = Date.now();
        showToast("Leaf diagnosis saved to scan history", "success");
        return true;
      } catch (err) {
        showError(
          err instanceof Error ? err.message : "Failed to save scan."
        );
        return false;
      }
    },
    [authUser, ensureAuthSession, showError, showToast]
  );

  const deleteScan = useCallback(
    async (id: string) => {
      if (!authUser) return;
      try {
        const res = await fetch(
          `/api/scans?id=${encodeURIComponent(id)}`,
          { method: "DELETE" }
        );
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          showError(
            `Failed to delete scan: ${data.error || res.statusText}`
          );
          return;
        }
        setSavedScans((prev) => prev.filter((item) => item.id !== id));
      } catch (err) {
        showError(
          err instanceof Error ? err.message : "Failed to delete scan."
        );
      }
    },
    [authUser, showError]
  );

  const executeChatCompletion = useCallback(
    async (
      messageText: string,
      historySnapshot: { role: "user" | "assistant"; content: string }[]
    ) => {
      if (!authUser) return;
      setChatSending(true);
      setChatError(null);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: messageText,
            history: historySnapshot,
            language,
            locationName:
              location.label ||
              [location.city, location.state].filter(Boolean).join(", "),
            farmContext: `${farmProfile.primaryCrop} (${farmProfile.cropStage}), ${farmProfile.soilType}, ${farmProfile.acreage} acres`,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          reply?: string;
          error?: string;
        };
        if (!res.ok || !data.reply) {
          throw new Error(
            data.error || "AI servers are briefly busy—please click Retry"
          );
        }

        const aiMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply,
          timestamp: new Date().toISOString(),
        };

        const saveAiRes = await fetch("/api/chat-history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(aiMsg),
        });
        if (!saveAiRes.ok) {
          const errJson = (await saveAiRes.json().catch(() => ({}))) as {
            error?: string;
          };
          showError(
            `Failed to save AI reply: ${errJson.error || saveAiRes.statusText}`
          );
        }

        setPendingRetryChat(null);
        setChatMessages((prev) => [...prev, aiMsg]);
        chatFetchedAtRef.current = Date.now();
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "AI servers are briefly busy—please click Retry";
        setPendingRetryChat({ message: messageText, historySnapshot });
        setChatError(msg);
        showError(msg);
      } finally {
        setChatSending(false);
      }
    },
    [
      authUser,
      farmProfile.acreage,
      farmProfile.cropStage,
      farmProfile.primaryCrop,
      farmProfile.soilType,
      language,
      location.city,
      location.label,
      location.state,
      showError,
    ]
  );

  const sendChatMessage = useCallback(
    async (text: string, contextTag?: string) => {
      const trimmed = text.trim();
      if (!trimmed || chatSending || !authUser) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        timestamp: new Date().toISOString(),
        contextTag,
      };

      const historySnapshot = [...chatMessages, userMsg]
        .slice(-10)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      setChatMessages((prev) => [...prev, userMsg]);
      setChatError(null);

      const saveUserRes = await fetch("/api/chat-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userMsg),
      }).catch(() => null);

      if (saveUserRes && !saveUserRes.ok) {
        const errJson = (await saveUserRes.json().catch(() => ({}))) as {
          error?: string;
        };
        showError(
          `Failed to save message: ${errJson.error || saveUserRes.statusText}`
        );
      }

      await executeChatCompletion(trimmed, historySnapshot);
    },
    [authUser, chatMessages, chatSending, executeChatCompletion, showError]
  );

  const retryLastChatMessage = useCallback(async () => {
    if (!pendingRetryChat || chatSending) return;
    await executeChatCompletion(
      pendingRetryChat.message,
      pendingRetryChat.historySnapshot
    );
  }, [chatSending, executeChatCompletion, pendingRetryChat]);

  const clearChatHistory = useCallback(async () => {
    if (!authUser) return;
    try {
      const res = await fetch("/api/chat-history", { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showError(
          `Failed to clear chat history: ${data.error || res.statusText}`
        );
        return;
      }
      setChatMessages([]);
      chatFetchedAtRef.current = Date.now();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to clear chat history."
      );
    }
  }, [authUser, showError]);

  const askFollowUpInChat = useCallback(
    (report: DiagnosisReport) => {
      const prompt = `My ${report.cropName} leaf scan detected "${report.diseaseName}" (${report.confidence}% confidence, ${report.severity} severity). What immediate organic & weather-safe steps should I take this week?`;
      setActiveTab("chat");
      void sendChatMessage(prompt, `${report.cropName} • ${report.diseaseName}`);
    },
    [sendChatMessage]
  );

  const signOut = useCallback(async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      authConfirmedRef.current = null;
      locationInitializedForUserRef.current = null;
      profileFetchedAtRef.current = null;
      scansFetchedAtRef.current = null;
      chatFetchedAtRef.current = null;
      mandiFetchedAtRef.current = null;
      setAuthUser(null);
      router.push("/login");
      router.refresh();
    }
  }, [router]);

  const refreshProfile = useCallback(
    async (force = true) => {
      await loadProfile(force);
    },
    [loadProfile]
  );

  const refreshScans = useCallback(
    async (force = true) => {
      await loadScans(force);
    },
    [loadScans]
  );

  const refreshChatHistory = useCallback(
    async (force = true) => {
      await loadChatHistory(force);
    },
    [loadChatHistory]
  );

  const displayName =
    farmProfile.fullName.trim() || authUser?.fullName?.trim() || "Farmer";

  const t = TRANSLATIONS[language];

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        language,
        setLanguage,
        t,
        authUser,
        displayName,
        setInitialAuthUser,
        toast,
        toastError: toast?.type === "error" ? toast.message : null,
        showToast,
        showError,
        clearError,
        signOut,
        location,
        locationReady,
        selectLocation,
        detectCurrentLocation,
        gpsDetecting,
        weather,
        weatherLoading,
        weatherError,
        refreshWeather,
        farmProfile,
        profileLoading,
        profileError,
        refreshProfile,
        updateFarmProfile,
        savedScans,
        scansLoading,
        scansError,
        refreshScans,
        saveScan,
        deleteScan,
        mandiData,
        mandiLoading,
        mandiError,
        mandiFilters,
        fetchMandiPrices: (filters, force) =>
          fetchMandiPrices(filters, force),
        latestCropPlan,
        setLatestCropPlan,
        chatMessages,
        chatLoading,
        chatLoadError,
        refreshChatHistory,
        chatSending,
        chatError,
        sendChatMessage,
        retryLastChatMessage,
        clearChatHistory,
        askFollowUpInChat,
        inspectedScan,
        setInspectedScan,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}

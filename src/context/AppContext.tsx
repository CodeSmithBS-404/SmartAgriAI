"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { INACTIVITY_LIMIT_MS, isPublicAuthPath } from "@/lib/auth-constants";
import { TRANSLATIONS, type Translations } from "@/lib/i18n";
import {
  ALL_INDIA_STATES_AND_UTS,
  normalizeIndianStateName,
} from "@/lib/india-states";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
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

export type ThemeMode = "light" | "dark";

const LOCATION_STORAGE_KEY = "agrismart_global_location_v1";
const THEME_STORAGE_KEY = "agrismart_theme_v1";
const THEME_EVENT_NAME = "agrismart-theme-change";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const VALID_TABS: readonly NavTab[] = [
  "dashboard",
  "scanner",
  "advisor",
  "chat",
  "market",
  "history",
];

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getThemeServerSnapshot(): ThemeMode {
  return "light";
}

function applyThemeToDom(next: ThemeMode) {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", next === "dark");
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(THEME_EVENT_NAME));
  }
}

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
  hasAppTabHistory: boolean;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  authUser: AuthUser | null;
  displayName: string;
  setInitialAuthUser: (user: AuthUser) => void;
  lastActivityAtRef: React.MutableRefObject<number>;
  recordUserActivity: () => void;
  toast: ToastNotification | null;
  toastError: string | null;
  showToast: (message: string, type?: ToastNotification["type"]) => void;
  showError: (message: string) => void;
  clearError: () => void;
  signOut: (reason?: "inactive") => Promise<void>;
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
  mandiManualOverride: boolean;
  fetchMandiPrices: (
    filters?: MandiFilters,
    force?: boolean,
    manual?: boolean
  ) => Promise<void>;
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
      const country = (parsed.country || "IN").trim().toUpperCase();
      return {
        city: parsed.city,
        district: parsed.district,
        state:
          country === "IN"
            ? normalizeIndianStateName(
                parsed.state || inferStateFromLocation(parsed.city)
              )
            : parsed.state || "",
        lat: parsed.lat,
        lon: parsed.lon,
        country,
        label:
          parsed.label ||
          [parsed.city, parsed.state, country].filter(Boolean).join(", "),
      };
    }
  } catch {
    // Ignore
  }
  return null;
}

function parseSavedLocationLabel(savedLabel: string): {
  city: string;
  state: string;
  country: string;
} {
  const parts = savedLabel
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length >= 3) {
    const last = parts[parts.length - 1];
    const country = /^[A-Za-z]{2}$/.test(last) ? last.toUpperCase() : "IN";
    const state =
      country === "IN"
        ? normalizeIndianStateName(parts[1] || inferStateFromLocation(savedLabel))
        : parts[1] || "";
    return { city: parts[0], state, country };
  }

  if (parts.length === 2) {
    if (/^[A-Za-z]{2}$/.test(parts[1])) {
      const country = parts[1].toUpperCase();
      return {
        city: parts[0],
        state: country === "IN" ? inferStateFromLocation(parts[0]) : "",
        country,
      };
    }
    const inferred = inferStateFromLocation(savedLabel);
    return {
      city: parts[0],
      state: normalizeIndianStateName(parts[1] || inferred),
      country: "IN",
    };
  }

  return {
    city: savedLabel,
    state: inferStateFromLocation(savedLabel),
    country: "IN",
  };
}

function mapSupabaseUserToAuthUser(user: User): AuthUser {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: user.id,
    email: user.email ?? "",
    fullName: typeof meta.full_name === "string" ? meta.full_name : undefined,
    farmLocation:
      typeof meta.farm_location === "string" ? meta.farm_location : undefined,
    farmLat: typeof meta.farm_lat === "number" ? meta.farm_lat : null,
    farmLon: typeof meta.farm_lon === "number" ? meta.farm_lon : null,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const [activeTab, setActiveTabState] = useState<NavTab>("dashboard");
  const activeTabRef = useRef<NavTab>("dashboard");
  const [tabHistoryDepth, setTabHistoryDepth] = useState(0);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const [language, setLanguageState] = useState<Language>("en");

  const setTheme = useCallback((mode: ThemeMode) => {
    applyThemeToDom(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    const current = getThemeSnapshot();
    applyThemeToDom(current === "dark" ? "light" : "dark");
  }, []);

  // Sync ?tab= URL parameter cleanly on initial mount & browser back/forward navigation
  useEffect(() => {
    if (typeof window === "undefined") return;

    const readTabFromUrl = (): NavTab => {
      const param = new URLSearchParams(window.location.search).get("tab");
      return VALID_TABS.includes(param as NavTab)
        ? (param as NavTab)
        : "dashboard";
    };

    const syncFromUrl = () => {
      const next = readTabFromUrl();
      activeTabRef.current = next;
      setActiveTabState(next);
    };

    void Promise.resolve().then(() => {
      if (window.location.pathname.startsWith("/dashboard")) {
        syncFromUrl();
      }
    });

    const handlePopState = () => {
      if (window.location.pathname.startsWith("/dashboard")) {
        syncFromUrl();
        setTabHistoryDepth((d) => Math.max(0, d - 1));
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const setActiveTab = useCallback((nextTab: NavTab) => {
    if (activeTabRef.current === nextTab) return;
    activeTabRef.current = nextTab;
    setActiveTabState(nextTab);
    if (
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/dashboard")
    ) {
      const targetUrl =
        nextTab === "dashboard" ? "/dashboard" : `/dashboard?tab=${nextTab}`;
      window.history.pushState({ agriTab: nextTab }, "", targetUrl);
      setTabHistoryDepth((d) => d + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const authUserRef = useRef<AuthUser | null>(null);
  const lastActivityAtRef = useRef<number>(0);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const recordUserActivity = useCallback(() => {
    lastActivityAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    authUserRef.current = authUser;
  }, [authUser]);

  useEffect(() => {
    lastActivityAtRef.current = Date.now();
  }, []);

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
  const [mandiManualOverride, setMandiManualOverride] = useState(false);
  const mandiManualOverrideRef = useRef(false);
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
    const active = authUserRef.current ?? authUser;
    if (!active || !isSupabaseConfigured()) return false;
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      authConfirmedRef.current = session.user.id;
      return true;
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      authConfirmedRef.current = null;
      if (!isPublicAuthPath(pathnameRef.current)) {
        router.push("/login");
      }
      return false;
    }
    authConfirmedRef.current = user.id;
    return true;
  }, [authUser, router]);

  const isFresh = (timestamp: number | null) =>
    timestamp !== null && Date.now() - timestamp < CACHE_TTL_MS;

  const loadProfile = useCallback(
    async (
      force = false,
      signal?: AbortSignal,
      userOverride?: AuthUser | null
    ): Promise<FarmProfile | null> => {
      const targetUser = userOverride ?? authUserRef.current ?? authUser;
      if (!targetUser) return null;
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
            targetUser.fullName,
            targetUser.farmLocation,
            targetUser.farmLat,
            targetUser.farmLon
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

  // Hydrate initial location from localStorage immediately so public feeds (Weather & Mandi) never stall on auth
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const localSaved = readLocationFromLocalStorage();
      if (localSaved) {
        setLocation(localSaved);
      }
      setLocationReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync auth state via Supabase onAuthStateChange (INITIAL_SESSION, SIGNED_IN, TOKEN_REFRESHED, SIGNED_OUT)
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        authConfirmedRef.current = null;
        locationInitializedForUserRef.current = null;
        profileFetchedAtRef.current = null;
        scansFetchedAtRef.current = null;
        chatFetchedAtRef.current = null;
        profileRef.current = DEFAULT_PROFILE;
        setAuthUser(null);
        setFarmProfile(DEFAULT_PROFILE);
        setSavedScans([]);
        setChatMessages([]);
        setLatestCropPlan(null);
        setInspectedScan(null);
        return;
      }

      if (
        (event === "INITIAL_SESSION" ||
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED") &&
        session?.user
      ) {
        const mappedUser = mapSupabaseUserToAuthUser(session.user);
        const prevUserId = authUserRef.current?.id;
        authConfirmedRef.current = session.user.id;
        authUserRef.current = mappedUser;
        setAuthUser(mappedUser);

        if (event === "SIGNED_IN" || prevUserId !== mappedUser.id) {
          lastActivityAtRef.current = Date.now();
          locationInitializedForUserRef.current = null;
          profileFetchedAtRef.current = null;
          scansFetchedAtRef.current = null;
          chatFetchedAtRef.current = null;
          void loadProfile(true, undefined, mappedUser);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadProfile]);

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
        const parsed = parseSavedLocationLabel(savedLabel);
        const resolved: GlobalLocation = {
          city: parsed.city,
          state: parsed.state,
          country: parsed.country,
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
          const topCountry = (top.country || "IN").trim().toUpperCase();
          const resolved: GlobalLocation = {
            city: top.name,
            district: top.district || undefined,
            state:
              topCountry === "IN"
                ? normalizeIndianStateName(
                    top.state || inferStateFromLocation(top.label)
                  )
                : top.state || "",
            country: topCountry,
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

      const ipCountry = (ipJson?.country || "IN").trim().toUpperCase();
      const resolved: GlobalLocation =
        ipJson?.city &&
        typeof ipJson.lat === "number" &&
        typeof ipJson.lon === "number"
          ? {
              city: ipJson.city,
              state:
                ipCountry === "IN"
                  ? normalizeIndianStateName(
                      ipJson.state || inferStateFromLocation(ipJson.city)
                    )
                  : ipJson.state || "",
              country: ipCountry,
              lat: ipJson.lat,
              lon: ipJson.lon,
              label:
                ipJson.label ||
                [ipJson.city, ipJson.state, ipCountry]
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
    [showError]
  );

  // Auto-sync Weather & Spray Advisory immediately once locationReady (decoupled from auth loading)
  useEffect(() => {
    if (!locationReady || isPublicAuthPath(pathname)) return;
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
  }, [pathname, location.lat, location.lon, locationReady, language, loadWeatherForCoords]);

  const refreshWeather = useCallback(async () => {
    await loadWeatherForCoords(location.lat, location.lon, language);
  }, [language, loadWeatherForCoords, location.lat, location.lon]);

  const fetchMandiPrices = useCallback(
    async (
      filters?: MandiFilters,
      force = false,
      signal?: AbortSignal,
      manual?: boolean
    ) => {
      if (typeof manual === "boolean") {
        mandiManualOverrideRef.current = manual;
        setMandiManualOverride(manual);
      }
      const target = filters ?? mandiFiltersRef.current;
      const filterKey = `${target.state}|${target.district || ""}|${target.commodity}|${target.market}`;

      if (
        !force &&
        mandiFilterKeyRef.current === filterKey &&
        isFresh(mandiFetchedAtRef.current)
      ) {
        return;
      }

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
    [showError]
  );

  // Auto-sync Mandi Market Prices immediately once locationReady (decoupled from auth loading)
  useEffect(() => {
    if (!locationReady || isPublicAuthPath(pathname)) return;
    if (mandiManualOverrideRef.current) return;

    const controller = new AbortController();
    const syncMandi = async () => {
      await Promise.resolve();
      if (controller.signal.aborted || mandiManualOverrideRef.current) return;
      const isIndia = (location.country || "IN").toUpperCase() === "IN";
      const syncedFilters: MandiFilters = isIndia
        ? {
            state: normalizeIndianStateName(
              location.state || inferStateFromLocation(location.city)
            ),
            district: location.district || location.city,
            commodity: "",
            market: "",
          }
        : {
            state: "",
            district: "",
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
    pathname,
    location.country,
    location.state,
    location.district,
    location.city,
    locationReady,
    fetchMandiPrices,
  ]);

  // Silent session refresh on browser tab return when user has not exceeded the inactivity limit
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const handleVisibilityRefresh = async () => {
      if (document.visibilityState !== "visible") return;
      if (!authUserRef.current || isPublicAuthPath(pathnameRef.current)) return;

      const idleMs = Date.now() - lastActivityAtRef.current;
      if (idleMs >= INACTIVITY_LIMIT_MS) return;

      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          authConfirmedRef.current = session.user.id;
          const mappedUser = mapSupabaseUserToAuthUser(session.user);
          authUserRef.current = mappedUser;
          setAuthUser(mappedUser);
        }
      } catch {
        // Silent failure; individual requests handle retry cleanly
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityRefresh);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityRefresh);
    };
  }, []);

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
      const countryCode = (loc.country || "IN").trim().toUpperCase();
      const isIndia = countryCode === "IN";
      const resolvedState = isIndia
        ? normalizeIndianStateName(
            loc.state || inferStateFromLocation(loc.label)
          )
        : (loc.state || "").trim();

      // Only reset manual Mandi filters when user explicitly selects a new Indian location
      if (isIndia) {
        mandiManualOverrideRef.current = false;
        setMandiManualOverride(false);
      }

      const nextGlobal: GlobalLocation = {
        city: loc.name,
        district: isIndia ? loc.district || undefined : undefined,
        state: resolvedState,
        lat: loc.lat,
        lon: loc.lon,
        country: countryCode,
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
    [sendChatMessage, setActiveTab]
  );

  const signOut = useCallback(
    async (reason?: "inactive") => {
      if (!authUserRef.current && isPublicAuthPath(pathnameRef.current)) {
        return;
      }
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
        authUserRef.current = null;
        setAuthUser(null);
        setSavedScans([]);
        setChatMessages([]);
        setWeather(null);
        setMandiData(null);
        setLatestCropPlan(null);
        setInspectedScan(null);
        activeTabRef.current = "dashboard";
        setActiveTabState("dashboard");
        try {
          localStorage.removeItem(LOCATION_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        const target =
          reason === "inactive" ? "/login?reason=inactive" : "/login";
        router.replace(target);
        router.refresh();
      }
    },
    [router]
  );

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
        hasAppTabHistory: tabHistoryDepth > 0,
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        t,
        authUser,
        displayName,
        setInitialAuthUser,
        lastActivityAtRef,
        recordUserActivity,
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
        mandiManualOverride,
        fetchMandiPrices: (filters, force, manual) =>
          fetchMandiPrices(filters, force, undefined, manual),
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

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { RealtimeChannel, User } from "@supabase/supabase-js";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { isPublicAuthPath } from "@/lib/auth-constants";
import { mandiLookupLruCache } from "@/lib/dsa/lruCache";
import {
  createTranslator,
  type TranslationHelper,
} from "@/lib/translations";
import { getTargetLanguageLabel } from "@/lib/language";
import {
  ACTIVE_CROP_IDS,
  computeCropStageMetrics,
  CROP_PROFILE_NAME_EN,
  CROP_STAGE_ORDER,
  inferCropId,
  inferStageKey,
  STAGE_PROFILE_NAME_EN,
} from "@/lib/crop-stages";
import {
  ALL_INDIA_STATES_AND_UTS,
  normalizeIndianStateName,
} from "@/lib/india-states";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  clearUserIndexedDbData,
  loadLocalChatSessions,
  loadLocalKhataEntries,
  loadLocalLeafScans,
  saveLocalChatSessions,
  saveLocalKhataEntries,
  saveLocalLeafScans,
} from "@/lib/localStore";
import {
  ACTIVE_TAB_SESSION_KEY,
  clearSessionActivityFromBrowser,
  detectDeviceSummary,
  isClientTabSessionAuthorized,
  isSessionExpired,
  LOCAL_LOGOUT_TS_KEY,
  LOGOUT_BROADCAST_KEY,
  readFreshLoginUserCache,
  readLoginAtTimestamp,
  readSessionActivityFromBrowser,
  REMEMBER_STORAGE_KEY,
  type SessionActivityMeta,
  TAB_ALIVE_STORAGE_KEY,
  writeLoginAtTimestamp,
  writeSessionActivityToBrowser,
} from "@/lib/session-activity";
import { createSafeUUID } from "@/lib/uuid";
import type {
  ActiveCropState,
  ChatMessage,
  ChatSession,
  CropAdvisorResult,
  DiagnosisReport,
  FarmKhataEntry,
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
  avatarUrl?: string | null;
  phone?: string;
  createdAt?: string;
}

export interface MandiFilters {
  state: string;
  district?: string;
  commodity: string;
  market: string;
}

export type ThemeMode = "light" | "dark";
export type MandiPriceUnit = "qtl" | "kg";

const LOCATION_STORAGE_KEY = "agrismart_global_location_v1";
const LANGUAGE_STORAGE_KEY = "agrismart_language_v1";
const CHAT_LANGUAGE_STORAGE_KEY = "smartagri_chat_lang";
const CHAT_LANG_OVERRIDE_KEY = "smartagri_chat_lang_override";
const ACTIVE_CROP_STORAGE_KEY = "agrismart_active_crop_v1";
const PRICE_UNIT_STORAGE_KEY = "agrismart_price_unit_v1";
const THEME_STORAGE_KEY = "smartagri_theme";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const DEFAULT_ACTIVE_CROP: ActiveCropState = {
  cropId: "wheat",
  stageKey: "vegetative",
  sowingDate: "",
  updatedAt: "",
};

function readActiveCropFromLocalStorage(): ActiveCropState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_CROP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveCropState>;
    if (
      parsed.cropId &&
      ACTIVE_CROP_IDS.includes(parsed.cropId) &&
      parsed.stageKey &&
      CROP_STAGE_ORDER.includes(parsed.stageKey)
    ) {
      return {
        cropId: parsed.cropId,
        stageKey: parsed.stageKey,
        sowingDate: typeof parsed.sowingDate === "string" ? parsed.sowingDate : "",
        updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveActiveCropToLocalStorage(state: ActiveCropState) {
  try {
    localStorage.setItem(ACTIVE_CROP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function readLanguageFromLocalStorage(): Language | null {
  try {
    const raw = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === "en" || raw === "hi" || raw === "bn") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function saveLanguageToLocalStorage(lang: Language) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

function readChatLanguageFromLocalStorage(): Language | null {
  try {
    const raw = localStorage.getItem(CHAT_LANGUAGE_STORAGE_KEY);
    if (raw === "en" || raw === "hi" || raw === "bn") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function readChatLanguageOverride(): Language | null {
  try {
    const raw = localStorage.getItem(CHAT_LANG_OVERRIDE_KEY);
    if (raw === "en" || raw === "hi" || raw === "bn") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function saveChatLanguageOverride(lang: Language) {
  try {
    localStorage.setItem(CHAT_LANG_OVERRIDE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

function clearChatLanguageOverride() {
  try {
    localStorage.removeItem(CHAT_LANG_OVERRIDE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function saveChatLanguageToLocalStorage(lang: Language) {
  try {
    localStorage.setItem(CHAT_LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

function readExplicitSavedTheme(): ThemeMode | null {
  try {
    const ls = localStorage.getItem(THEME_STORAGE_KEY);
    if (ls === "dark" || ls === "light") return ls;
  } catch {
    // Ignore storage access errors
  }
  if (typeof document !== "undefined") {
    const m = document.cookie.match(/(?:^|;\s*)smartagri_theme=(dark|light)/);
    if (m?.[1] === "dark" || m?.[1] === "light") return m[1];
  }
  return null;
}

function persistExplicitTheme(next: ThemeMode) {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", next === "dark");
    document.cookie = `${THEME_STORAGE_KEY}=${next}; path=/; max-age=31536000; samesite=lax`;
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
    localStorage.removeItem("agrismart_theme_v1");
  } catch {
    // Ignore storage errors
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
  avatarUrl: null,
  phone: "",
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
  avatar_url?: string | null;
  phone?: string | null;
  created_at?: string | null;
}

interface ScanHistoryRow {
  id: string;
  user_id: string;
  title?: string | null;
  crop_name: string;
  affected_part?: string | null;
  disease_detected: string;
  confidence: number;
  severity: "Low" | "Moderate" | "Critical";
  is_healthy: boolean;
  summary: string;
  symptoms: string[];
  treatment_plan: TreatmentPlan;
  image_data_url: string;
  thumbnail_url?: string | null;
  cloudinary_public_id?: string | null;
  clarity_status?: string | null;
  pinned?: boolean | null;
  language?: Language | null;
  created_at: string;
  updated_at?: string | null;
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

export interface MarketCalculatorPrefill {
  crop?: string;
  variety?: string;
  market?: string;
  district?: string;
  state?: string;
  modalPriceQtl?: number;
  fertilizerCost?: number;
  yieldPerAcre?: number;
  inputCostPerAcre?: number;
  transportCost?: number;
  nonce: number;
}

function subscribeOnlineStatus(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

type LogoutRedirectReason =
  | "signed_out_remotely"
  | "session_expired"
  | "inactive"
  | "loggedOut"
  | "browser_closed"
  | "unauthenticated";

function mapServerReasonToLogoutReason(reason?: string): LogoutRedirectReason {
  if (reason === "signed_out_remotely") return "signed_out_remotely";
  if (reason === "session_expired" || reason === "inactive") {
    return "session_expired";
  }
  if (reason === "browser_closed") return "browser_closed";
  return "unauthenticated";
}

interface AppContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  goBackTab: () => boolean;
  hasAppTabHistory: boolean;
  authLoading: boolean;
  isBootReady: boolean;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationHelper;
  authUser: AuthUser | null;
  displayName: string;
  setInitialAuthUser: (user: AuthUser) => void;
  sessionMeta: SessionActivityMeta | null;
  lastActivityAtRef: React.MutableRefObject<number>;
  recordUserActivity: (forcePersist?: boolean) => void;
  isSigningOut: boolean;
  signOutModalOpen: boolean;
  openSignOutModal: () => void;
  closeSignOutModal: () => void;
  toast: ToastNotification | null;
  toastError: string | null;
  showToast: (message: string, type?: ToastNotification["type"]) => void;
  showError: (message: string) => void;
  clearError: () => void;
  signOut: (
    reasonOrScope?: "inactive" | "session_expired" | "local" | "global"
  ) => Promise<void>;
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
  avatarUrl: string | null;
  profileLoading: boolean;
  profileError: string | null;
  refreshProfile: (force?: boolean) => Promise<void>;
  updateFarmProfile: (profile: FarmProfile) => Promise<boolean>;
  uploadAvatar: (file: File) => Promise<boolean>;
  removeAvatar: () => Promise<boolean>;
  // Active Crop Stage (Live & Synced)
  activeCrop: ActiveCropState;
  updateActiveCrop: (next: Partial<ActiveCropState>) => void;
  advanceCropStage: () => void;
  // Scan History
  savedScans: DiagnosisReport[];
  scansLoading: boolean;
  scansError: string | null;
  refreshScans: (force?: boolean) => Promise<void>;
  recordCompletedScan: (report: DiagnosisReport) => void;
  saveScan: (report: DiagnosisReport) => Promise<boolean>;
  renameScan: (id: string, newTitle: string) => void;
  togglePinScan: (id: string) => void;
  deleteScan: (id: string) => Promise<void>;
  clearAllScans: () => Promise<void>;
  // Unified Storage Sync Status
  storageSyncStatus: "synced" | "local_only" | "syncing";
  storageSyncError: string | null;
  // Farm Khata (Season Expense & Harvest Ledger)
  khataEntries: FarmKhataEntry[];
  khataLoading: boolean;
  khataError: string | null;
  refreshKhata: (force?: boolean) => Promise<void>;
  addKhataEntry: (
    entry: Omit<FarmKhataEntry, "id" | "createdAt" | "updatedAt">
  ) => Promise<FarmKhataEntry | null>;
  updateKhataEntry: (
    id: string,
    patch: Partial<Omit<FarmKhataEntry, "id" | "createdAt">>
  ) => Promise<FarmKhataEntry | null>;
  deleteKhataEntry: (id: string) => Promise<void>;
  clearAllKhataEntries: () => Promise<void>;
  // Mandi Market
  mandiData: MandiPricesResponse | null;
  mandiLoading: boolean;
  mandiError: string | null;
  mandiFilters: MandiFilters;
  mandiManualOverride: boolean;
  priceUnit: MandiPriceUnit;
  setPriceUnit: (unit: MandiPriceUnit) => void;
  fetchMandiPrices: (
    filters?: MandiFilters,
    force?: boolean,
    manual?: boolean
  ) => Promise<void>;
  marketPrefill: MarketCalculatorPrefill | null;
  setMarketPrefill: (prefill: Omit<MarketCalculatorPrefill, "nonce"> | null) => void;
  suggestionsJumpQuery: { query: string; nonce: number } | null;
  setSuggestionsJumpQuery: (query: string | null) => void;
  startNewScanSignal: number;
  triggerNewScan: () => void;
  isOnline: boolean;
  // Crop Advisor
  latestCropPlan: CropAdvisorResult | null;
  setLatestCropPlan: (plan: CropAdvisorResult | null) => void;
  // Chat & Multi-Session History
  chatLanguage: Language;
  setChatLanguage: (lang: Language) => void;
  syncChatLanguageToLoginLanguage: (explicitLang?: Language) => void;
  chatMessages: ChatMessage[];
  chatSessions: ChatSession[];
  activeChatSessionId: string;
  loadChatSession: (sessionId: string) => void;
  renameChatSession: (sessionId: string, newTitle: string) => void;
  togglePinChatSession: (sessionId: string) => void;
  deleteChatSession: (sessionId: string) => Promise<ChatSession | null>;
  restoreDeletedChatSession: (session: ChatSession) => Promise<void>;
  clearAllChatSessions: () => Promise<void>;
  chatDraft: string;
  setChatDraft: (val: string | ((prev: string) => string)) => void;
  chatTranslations: Record<Language, Record<string, string>>;
  setChatTranslations: React.Dispatch<
    React.SetStateAction<Record<Language, Record<string, string>>>
  >;
  chatHiddenBeforeIso: string | null;
  startNewChat: () => void;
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
  fallbackLon?: number | null,
  fallbackAvatarUrl?: string | null,
  fallbackPhone?: string
): FarmProfile {
  const rowAvatar =
    typeof row.avatar_url === "string" && row.avatar_url.startsWith("https://")
      ? row.avatar_url
      : null;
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
    avatarUrl: rowAvatar ?? fallbackAvatarUrl ?? null,
    phone: row.phone?.trim() || fallbackPhone || "",
    createdAt: row.created_at || undefined,
  };
}

function mapScanRow(row: ScanHistoryRow): DiagnosisReport {
  const plan = (row.treatment_plan ?? {
    organicTreatment: [],
    chemicalTreatment: { steps: [], caution: "" },
    preventionSteps: [],
  }) as TreatmentPlan & {
    title?: string;
    conditionType?: DiagnosisReport["conditionType"];
    language?: Language;
    cloudinaryPublicId?: string;
    thumbnailUrl?: string;
    clarityStatus?: DiagnosisReport["clarityStatus"];
    affectedPart?: string;
    pinned?: boolean;
  };
  const resolvedImage = row.image_data_url || row.thumbnail_url || plan.thumbnailUrl || "";
  const resolvedThumb = row.thumbnail_url || plan.thumbnailUrl || resolvedImage;
  return {
    id: row.id,
    timestamp: row.created_at,
    updatedAt: row.updated_at || row.created_at,
    title: row.title || plan.title || `${row.crop_name} — ${row.disease_detected}`,
    language: row.language || plan.language || "en",
    imageDataUrl: resolvedImage,
    thumbnailUrl: resolvedThumb,
    cloudinaryPublicId:
      row.cloudinary_public_id || plan.cloudinaryPublicId || undefined,
    clarityStatus:
      (row.clarity_status as DiagnosisReport["clarityStatus"]) ||
      plan.clarityStatus,
    affectedPart: row.affected_part || plan.affectedPart || "leaf",
    pinned: Boolean(row.pinned ?? plan.pinned),
    isPlant: true,
    cropName: row.crop_name,
    conditionType:
      plan.conditionType ??
      (row.is_healthy ? "Healthy" : "Fungal/Bacterial/Viral Disease"),
    diseaseName: row.disease_detected,
    confidence: Number(row.confidence) || 0,
    severity: row.severity,
    isHealthy: row.is_healthy,
    summary: row.summary,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    organicTreatment: Array.isArray(plan.organicTreatment)
      ? plan.organicTreatment
      : [],
    organicDetails: (plan as { organicDetails?: DiagnosisReport["organicDetails"] })
      .organicDetails,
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

const LOCAL_SCANS_PREFIX = "agrismart_scan_history_v1_";
const LOCAL_SESSIONS_PREFIX = "agrismart_chat_sessions_v1_";
const GLOBAL_CHAT_SESSIONS_KEY = "smartagri_chat_sessions";
const LOCAL_CHAT_TRANS_KEY = "agrismart_chat_translations_v1";

function writeLocalScans(userId: string | undefined | null, scans: DiagnosisReport[]) {
  if (!userId) return;
  void saveLocalLeafScans(userId, scans);
}

function sortScans(scans: DiagnosisReport[]): DiagnosisReport[] {
  return [...scans]
    .sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDiff !== 0) return pinDiff;
      const bTs = Date.parse(b.updatedAt || b.timestamp);
      const aTs = Date.parse(a.updatedAt || a.timestamp);
      return bTs - aTs;
    })
    .slice(0, 40);
}

function mergeScans(
  remote: DiagnosisReport[],
  local: DiagnosisReport[]
): DiagnosisReport[] {
  const map = new Map<string, DiagnosisReport>();
  for (const item of local) {
    map.set(item.id, item);
  }
  for (const item of remote) {
    const existing = map.get(item.id);
    const existingTs = existing
      ? Date.parse(existing.updatedAt || existing.timestamp)
      : 0;
    const incomingTs = Date.parse(item.updatedAt || item.timestamp);
    if (!existing || incomingTs >= existingTs) {
      map.set(item.id, {
        ...existing,
        ...item,
        imageDataUrl:
          item.imageDataUrl ||
          existing?.imageDataUrl ||
          item.thumbnailUrl ||
          existing?.thumbnailUrl ||
          "",
        thumbnailUrl:
          item.thumbnailUrl ||
          existing?.thumbnailUrl ||
          item.imageDataUrl ||
          existing?.imageDataUrl ||
          "",
        pinned: Boolean(
          item.pinned || (existing?.pinned && existingTs >= incomingTs)
        ),
      });
    }
  }
  return sortScans(Array.from(map.values()));
}

function sortKhataEntries(entries: FarmKhataEntry[]): FarmKhataEntry[] {
  return [...entries]
    .sort((a, b) => {
      const dateCmp = (b.entryDate || "").localeCompare(a.entryDate || "");
      if (dateCmp !== 0) return dateCmp;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    })
    .slice(0, 200);
}

function mergeKhataEntries(
  remote: FarmKhataEntry[],
  local: FarmKhataEntry[]
): FarmKhataEntry[] {
  const map = new Map<string, FarmKhataEntry>();
  for (const item of local) map.set(item.id, item);
  for (const item of remote) {
    const existing = map.get(item.id);
    const existingTs = existing
      ? Date.parse(existing.updatedAt || existing.createdAt)
      : 0;
    const incomingTs = Date.parse(item.updatedAt || item.createdAt);
    if (!existing || incomingTs >= existingTs) {
      map.set(item.id, item);
    }
  }
  return sortKhataEntries(Array.from(map.values()));
}

function sortSessions(sessions: ChatSession[]): ChatSession[] {
  return [...sessions]
    .sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDiff !== 0) return pinDiff;
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    })
    .slice(0, 40);
}

function readLocalSessions(userId?: string | null): ChatSession[] {
  const results: ChatSession[] = [];
  try {
    if (userId) {
      const rawUser = localStorage.getItem(`${LOCAL_SESSIONS_PREFIX}${userId}`);
      if (rawUser) {
        const parsed = JSON.parse(rawUser) as ChatSession[];
        if (Array.isArray(parsed)) results.push(...parsed);
      }
    }
    const rawGlobal = localStorage.getItem(GLOBAL_CHAT_SESSIONS_KEY);
    if (rawGlobal) {
      const parsedGlobal = JSON.parse(rawGlobal) as ChatSession[];
      if (Array.isArray(parsedGlobal) && results.length === 0) {
        results.push(...parsedGlobal);
      }
    }
  } catch {
    return [];
  }
  return sortSessions(results);
}

function writeLocalSessions(
  userId: string | undefined | null,
  sessions: ChatSession[]
) {
  const sorted = sortSessions(sessions);
  try {
    localStorage.setItem(GLOBAL_CHAT_SESSIONS_KEY, JSON.stringify(sorted));
  } catch {
    // Ignore quota errors
  }
  if (userId) {
    void saveLocalChatSessions(userId, sorted);
  }
}

function mergeSessions(
  remote: ChatSession[],
  local: ChatSession[]
): ChatSession[] {
  const map = new Map<string, ChatSession>();
  for (const s of local) map.set(s.id, s);
  for (const s of remote) {
    const existing = map.get(s.id);
    if (!existing || Date.parse(s.updatedAt) >= Date.parse(existing.updatedAt)) {
      map.set(s.id, {
        ...s,
        pinned: Boolean(s.pinned || (existing?.pinned && Date.parse(existing.updatedAt) >= Date.parse(s.updatedAt))),
      });
    }
  }
  return sortSessions(Array.from(map.values()));
}

function readLocalChatTranslations(): Record<Language, Record<string, string>> {
  try {
    const raw = localStorage.getItem(LOCAL_CHAT_TRANS_KEY);
    if (!raw) return { en: {}, hi: {}, bn: {} };
    const parsed = JSON.parse(raw) as Partial<
      Record<Language, Record<string, string>>
    >;
    return {
      en: parsed.en ?? {},
      hi: parsed.hi ?? {},
      bn: parsed.bn ?? {},
    };
  } catch {
    return { en: {}, hi: {}, bn: {} };
  }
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
  const rawAvatar =
    typeof meta.avatar_url === "string" && meta.avatar_url.startsWith("https://")
      ? meta.avatar_url
      : null;
  return {
    id: user.id,
    email: user.email ?? "",
    fullName: typeof meta.full_name === "string" ? meta.full_name : undefined,
    farmLocation:
      typeof meta.farm_location === "string" ? meta.farm_location : undefined,
    farmLat: typeof meta.farm_lat === "number" ? meta.farm_lat : null,
    farmLon: typeof meta.farm_lon === "number" ? meta.farm_lon : null,
    avatarUrl: rawAvatar,
    phone: typeof meta.phone === "string" ? meta.phone : undefined,
    createdAt: user.created_at,
  };
}

export function AppProvider({
  children,
  initialTheme = "light",
}: {
  children: React.ReactNode;
  initialTheme?: ThemeMode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthRoute = isPublicAuthPath(pathname);
  const pathnameRef = useRef(pathname);
  const [activeTab, setActiveTabState] = useState<NavTab>("dashboard");
  const activeTabRef = useRef<NavTab>("dashboard");
  const tabHistoryRef = useRef<NavTab[]>([]);
  const [hasAppTabHistory, setHasAppTabHistory] = useState(false);
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);
  const [themeSynced, setThemeSynced] = useState<boolean>(false);
  const [bootCapReached, setBootCapReached] = useState<boolean>(false);
  const [bootPhase, setBootPhase] = useState<"active" | "exiting" | "hidden">(
    "active"
  );
  const [language, setLanguageState] = useState<Language>("en");

  // Sync saved explicit theme on client mount without ever writing defaults or reading OS prefers-color-scheme
  useEffect(() => {
    const saved = readExplicitSavedTheme();
    const target = saved ?? initialTheme;
    document.documentElement.classList.toggle("dark", target === "dark");
    void Promise.resolve().then(() => {
      if (saved) setThemeState(saved);
      setThemeSynced(true);
    });

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === THEME_STORAGE_KEY &&
        (e.newValue === "light" || e.newValue === "dark")
      ) {
        document.documentElement.classList.toggle("dark", e.newValue === "dark");
        setThemeState(e.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [initialTheme]);

  // Hard boot veil timeout cap: instant release on auth routes, 4s max on dashboard
  useEffect(() => {
    if (isAuthRoute) {
      const t0 = window.setTimeout(() => setBootCapReached(true), 0);
      return () => window.clearTimeout(t0);
    }
    const timer = window.setTimeout(() => {
      setBootCapReached(true);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [isAuthRoute]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    persistExplicitTheme(mode);
  }, []);

  const setActiveTab = useCallback((nextTab: NavTab) => {
    if (activeTabRef.current === nextTab) return;
    tabHistoryRef.current = [...tabHistoryRef.current.slice(-15), activeTabRef.current];
    activeTabRef.current = nextTab;
    setActiveTabState(nextTab);
    setHasAppTabHistory(tabHistoryRef.current.length > 0);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const goBackTab = useCallback((): boolean => {
    if (tabHistoryRef.current.length > 0) {
      const prevTab = tabHistoryRef.current[tabHistoryRef.current.length - 1];
      tabHistoryRef.current = tabHistoryRef.current.slice(0, -1);
      activeTabRef.current = prevTab;
      setActiveTabState(prevTab);
      setHasAppTabHistory(tabHistoryRef.current.length > 0);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return true;
    }
    if (activeTabRef.current !== "dashboard") {
      activeTabRef.current = "dashboard";
      setActiveTabState("dashboard");
      setHasAppTabHistory(false);
      return true;
    }
    return false;
  }, []);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const authUserRef = useRef<AuthUser | null>(null);
  const [sessionMeta, setSessionMeta] = useState<SessionActivityMeta | null>(null);
  const sessionMetaRef = useRef<SessionActivityMeta | null>(null);
  const lastPersistedActivityRef = useRef<number>(0);
  const lastActivityAtRef = useRef<number>(0);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isSigningOutRef = useRef(false);
  const isLocalGlobalSignOutRef = useRef(false);
  const sessionChannelRef = useRef<RealtimeChannel | null>(null);
  const sessionCheckInFlightRef = useRef(false);
  const forceLocalLogoutRef = useRef<
    ((
      reason?:
        | "signed_out_remotely"
        | "session_expired"
        | "inactive"
        | "loggedOut"
        | "browser_closed"
        | "unauthenticated"
    ) => Promise<void>) | null
  >(null);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    () => true
  );
  const [marketPrefill, setMarketPrefillState] =
    useState<MarketCalculatorPrefill | null>(null);
  const [suggestionsJumpQuery, setSuggestionsJumpQueryState] = useState<{
    query: string;
    nonce: number;
  } | null>(null);
  const [startNewScanSignal, setStartNewScanSignal] = useState(0);

  const setMarketPrefill = useCallback(
    (prefill: Omit<MarketCalculatorPrefill, "nonce"> | null) => {
      setMarketPrefillState(
        prefill ? { ...prefill, nonce: Date.now() } : null
      );
    },
    []
  );

  const setSuggestionsJumpQuery = useCallback((query: string | null) => {
    setSuggestionsJumpQueryState(
      query && query.trim() ? { query: query.trim(), nonce: Date.now() } : null
    );
  }, []);

  const triggerNewScan = useCallback(() => {
    setStartNewScanSignal((prev) => prev + 1);
  }, []);

  const openSignOutModal = useCallback(() => setSignOutModalOpen(true), []);
  const closeSignOutModal = useCallback(() => setSignOutModalOpen(false), []);

  const recordUserActivity = useCallback((forcePersist = false) => {
    const now = Date.now();
    lastActivityAtRef.current = now;
    const current = sessionMetaRef.current;
    if (!current) return;
    if (forcePersist || now - lastPersistedActivityRef.current >= 60 * 1000) {
      lastPersistedActivityRef.current = now;
      const updated: SessionActivityMeta = {
        ...current,
        lastActivityAt: now,
      };
      sessionMetaRef.current = updated;
      setSessionMeta(updated);
      writeSessionActivityToBrowser(updated);
    }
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
  const [activeCrop, setActiveCrop] = useState<ActiveCropState>(DEFAULT_ACTIVE_CROP);
  const activeCropRef = useRef<ActiveCropState>(DEFAULT_ACTIVE_CROP);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Scans state
  const [savedScans, setSavedScans] = useState<DiagnosisReport[]>([]);
  const savedScansRef = useRef<DiagnosisReport[]>([]);
  const hasHydratedScansRef = useRef<boolean>(false);
  const [scansLoading, setScansLoading] = useState(false);
  const [scansError, setScansError] = useState<string | null>(null);
  const [storageSyncStatus, setStorageSyncStatus] = useState<
    "synced" | "local_only" | "syncing"
  >("synced");
  const [storageSyncError, setStorageSyncError] = useState<string | null>(null);

  // Farm Khata state
  const [khataEntries, setKhataEntries] = useState<FarmKhataEntry[]>([]);
  const khataEntriesRef = useRef<FarmKhataEntry[]>([]);
  const hasHydratedKhataRef = useRef<boolean>(false);
  const khataFetchedAtRef = useRef<number | null>(null);
  const [khataLoading, setKhataLoading] = useState(false);
  const [khataError, setKhataError] = useState<string | null>(null);

  // Weather state
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [priceUnit, setPriceUnitState] = useState<MandiPriceUnit>("qtl");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const stored = window.localStorage.getItem(PRICE_UNIT_STORAGE_KEY);
        if (stored === "qtl" || stored === "kg") {
          setPriceUnitState(stored);
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setPriceUnit = useCallback((unit: MandiPriceUnit) => {
    setPriceUnitState(unit);
    try {
      window.localStorage.setItem(PRICE_UNIT_STORAGE_KEY, unit);
    } catch {
      // Ignore storage errors
    }
  }, []);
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

  // Chat state (multi-session + persisted across tab switches & session reloads)
  const [chatLanguage, setChatLanguageState] = useState<Language>("en");
  const chatLanguageRef = useRef<Language>("en");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const chatSessionsRef = useRef<ChatSession[]>([]);
  const hasHydratedChatSessionsRef = useRef<boolean>(false);
  const [activeChatSessionId, setActiveChatSessionId] = useState<string>("");
  const [chatDraft, setChatDraftState] = useState<string>("");
  const [chatHiddenBeforeIso, setChatHiddenBeforeIso] = useState<string | null>(
    null
  );
  const [chatTranslations, setChatTranslations] = useState<
    Record<Language, Record<string, string>>
  >(() =>
    typeof window !== "undefined"
      ? readLocalChatTranslations()
      : { en: {}, hi: {}, bn: {} }
  );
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
  const userChangedLangRef = useRef<boolean>(false);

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

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setThemeState(next);
    persistExplicitTheme(next);
    const tr = createTranslator(language);
    showToast(
      tr("common.themeSwitched", {
        theme:
          next === "dark" ? tr.common.darkModeName : tr.common.lightModeName,
      }),
      "info"
    );
  }, [language, showToast, theme]);

  const setInitialAuthUser = useCallback((user: AuthUser) => {
    if (!isClientTabSessionAuthorized()) {
      // Do not unblock dashboard UI or accept SSR initialUser if non-remembered tab was closed & reopened
      return;
    }
    authUserRef.current = user;
    setAuthUser((prev) => {
      if (prev?.id === user.id) return prev;
      return user;
    });
    setAuthLoading(false);
    if (user.fullName || user.farmLocation || user.farmLat || user.avatarUrl || user.phone) {
      setFarmProfile((prev) => {
        const next = {
          ...prev,
          fullName: prev.fullName || user.fullName || "",
          farmLocation: prev.farmLocation || user.farmLocation || "",
          farmLat: prev.farmLat ?? user.farmLat ?? null,
          farmLon: prev.farmLon ?? user.farmLon ?? null,
          avatarUrl: prev.avatarUrl ?? user.avatarUrl ?? null,
          phone: prev.phone || user.phone || "",
          createdAt: prev.createdAt || user.createdAt,
        };
        profileRef.current = next;
        return next;
      });
    }
  }, []);

  const ensureAuthSession = useCallback(async (): Promise<boolean> => {
    return Boolean(authUserRef.current ?? authUser);
  }, [authUser]);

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
        if (res.status === 401) {
          const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
          void forceLocalLogoutRef.current?.(
            mapServerReasonToLogoutReason(errJson.reason)
          );
          return null;
        }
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
            targetUser.farmLon,
            targetUser.avatarUrl,
            targetUser.phone
          );
          profileRef.current = mapped;
          setFarmProfile(mapped);
          const localCrop = readActiveCropFromLocalStorage();
          if (!localCrop) {
            const derived: ActiveCropState = {
              cropId: inferCropId(mapped.primaryCrop),
              stageKey: inferStageKey(mapped.cropStage),
              sowingDate: "",
              updatedAt: new Date().toISOString(),
            };
            activeCropRef.current = derived;
            setActiveCrop(derived);
            saveActiveCropToLocalStorage(derived);
          }
          const localLang = readLanguageFromLocalStorage();
          const resolvedUiLang = userChangedLangRef.current
            ? undefined
            : localLang ?? mapped.preferredLanguage;
          if (userChangedLangRef.current) {
            // Preserve active session choice made before profile finished loading
          } else if (localLang) {
            setLanguageState(localLang);
          } else {
            setLanguageState(mapped.preferredLanguage);
            saveLanguageToLocalStorage(mapped.preferredLanguage);
          }
          if (!readChatLanguageOverride() && !readChatLanguageFromLocalStorage() && resolvedUiLang) {
            chatLanguageRef.current = resolvedUiLang;
            saveChatLanguageToLocalStorage(resolvedUiLang);
            setChatLanguageState(resolvedUiLang);
          }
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

  // Hydrate initial location & language from localStorage immediately so UI never stalls on auth
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const localSaved = readLocationFromLocalStorage();
      if (localSaved) {
        setLocation(localSaved);
      }
      const savedLang = readLanguageFromLocalStorage();
      if (savedLang) {
        setLanguageState(savedLang);
      }
      const overrideChatLang = readChatLanguageOverride();
      const savedChatLang = readChatLanguageFromLocalStorage();
      const initialChatLang = overrideChatLang ?? savedChatLang ?? savedLang ?? "en";
      chatLanguageRef.current = initialChatLang;
      setChatLanguageState(initialChatLang);
      const savedCrop = readActiveCropFromLocalStorage();
      if (savedCrop) {
        activeCropRef.current = savedCrop;
        setActiveCrop(savedCrop);
      }
      try {
        const savedDraft = sessionStorage.getItem("agrismart_chat_draft_v1");
        if (savedDraft) setChatDraftState(savedDraft);
        const savedCutoff = sessionStorage.getItem(
          "agrismart_chat_cutoff_v1"
        );
        if (savedCutoff) setChatHiddenBeforeIso(savedCutoff);
      } catch {
        // Ignore sessionStorage restrictions
      }
      setActiveChatSessionId((prev) => prev || createSafeUUID());
      setLocationReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate auth in a single fast path (0ms on /login, fresh login cache -> getSession -> session-check fallback)
  useEffect(() => {
    if (isAuthRoute || !isSupabaseConfigured()) {
      void Promise.resolve().then(() => setAuthLoading(false));
      return;
    }

    let cancelled = false;
    const supabase = createClient();

    // Hard 4-second failsafe so /dashboard never stalls indefinitely
    const failsafeTimer = window.setTimeout(() => {
      if (!cancelled) {
        setAuthLoading(false);
      }
    }, 4000);

    const hydrateInitialSession = async () => {
      try {
        // 0. Strict Tab-Exit Session Enforcement (unless "Keep me signed in" or live open tab)
        const isRemembered =
          localStorage.getItem(REMEMBER_STORAGE_KEY) === "1" ||
          document.cookie.includes("smartagri_session_mode=remember");
        const isTabAlive =
          sessionStorage.getItem(TAB_ALIVE_STORAGE_KEY) === "1";

        if (!isRemembered && !isTabAlive) {
          isSigningOutRef.current = true;
          clearSessionActivityFromBrowser();
          try {
            await fetch("/api/auth/logout", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ scope: "local" }),
              keepalive: true,
              cache: "no-store",
            });
          } catch {
            // Ignore offline errors; always clear local state & return to /login
          }
          if (cancelled) return;
          authConfirmedRef.current = null;
          authUserRef.current = null;
          setAuthUser(null);
          setAuthLoading(false);
          window.location.replace("/login");
          return;
        }

        // 1. Instant 0ms handoff from POST /api/auth/login (smartagri_fresh_login_user, 30s TTL)
        const freshLogin = readFreshLoginUserCache();
        if (freshLogin?.user?.id) {
          if (cancelled) return;
          const mapped = mapSupabaseUserToAuthUser(
            freshLogin.user as unknown as User
          );
          authConfirmedRef.current = freshLogin.user.id;
          authUserRef.current = mapped;
          setAuthUser(mapped);
          setAuthLoading(false);
          // Warm browser Supabase client cache non-blockingly
          void supabase.auth.getSession().catch(() => {});
          return;
        }

        // 2. If SSR initialUser was already supplied to HomeClient, unblock UI immediately
        if (authUserRef.current?.id) {
          setAuthLoading(false);
          return;
        }

        // 3. Single fast local browser session read (no sequential getUser() waterfall)
        const { data: sessionData } = await supabase.auth.getSession();
        const activeUser = sessionData?.session?.user ?? null;

        if (activeUser) {
          if (cancelled) return;
          const mapped = mapSupabaseUserToAuthUser(activeUser);
          authConfirmedRef.current = activeUser.id;
          authUserRef.current = mapped;
          setAuthUser(mapped);
          setAuthLoading(false);
          return;
        }

        // 4. Server cookie fallback (handles HTTP LAN cookies before browser client reads session)
        if (!isPublicAuthPath(pathnameRef.current)) {
          const res = await fetch("/api/auth/session-check", {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          });
          if (cancelled) return;
          if (res.ok) {
            const json = (await res.json().catch(() => ({}))) as {
              valid?: boolean;
              user?: {
                id: string;
                email?: string;
                user_metadata?: Record<string, unknown>;
              };
            };
            if (json.valid && json.user?.id) {
              const mapped = mapSupabaseUserToAuthUser(
                json.user as unknown as User
              );
              authConfirmedRef.current = json.user.id;
              authUserRef.current = mapped;
              setAuthUser(mapped);
              return;
            }
          }
        }

        if (!cancelled && !authUserRef.current) {
          setAuthUser(null);
        }
      } catch (err) {
        console.error("[auth] Initial hydration failed:", err);
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    };

    void hydrateInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        authConfirmedRef.current = null;
        locationInitializedForUserRef.current = null;
        profileFetchedAtRef.current = null;
        scansFetchedAtRef.current = null;
        chatFetchedAtRef.current = null;
        hasHydratedChatSessionsRef.current = false;
        chatSessionsRef.current = [];
        hasHydratedScansRef.current = false;
        savedScansRef.current = [];
        profileRef.current = DEFAULT_PROFILE;
        authUserRef.current = null;
        setAuthUser(null);
        setFarmProfile(DEFAULT_PROFILE);
        setSavedScans([]);
        setChatSessions([]);
        setChatMessages([]);
        setLatestCropPlan(null);
        setInspectedScan(null);
        setAuthLoading(false);
        if (
          !isSigningOutRef.current &&
          !isLocalGlobalSignOutRef.current &&
          !isPublicAuthPath(pathnameRef.current)
        ) {
          clearSessionActivityFromBrowser();
          try {
            localStorage.setItem(LOGOUT_BROADCAST_KEY, String(Date.now()));
          } catch {
            // Ignore
          }
          window.location.replace("/login?status=signed_out");
        }
        return;
      }

      if (!session?.user) {
        // INITIAL_SESSION with null is common right after server-side /api/auth/login on HTTP LAN;
        // do NOT wipe SSR initialUser or interrupt hydrateInitialSession().
        if (event === "INITIAL_SESSION") {
          return;
        }
        if (!authUserRef.current) {
          setAuthLoading(false);
        }
        return;
      }

      if (!isClientTabSessionAuthorized()) {
        return;
      }

      const mappedUser = mapSupabaseUserToAuthUser(session.user);
      const prevUserId = authUserRef.current?.id;
      authConfirmedRef.current = session.user.id;
      authUserRef.current = mappedUser;
      setAuthUser(mappedUser);
      setAuthLoading(false);

      if (event === "SIGNED_IN" || prevUserId !== mappedUser.id) {
        isSigningOutRef.current = false;
        isLocalGlobalSignOutRef.current = false;
        lastActivityAtRef.current = Date.now();
        locationInitializedForUserRef.current = null;
        profileFetchedAtRef.current = null;
        scansFetchedAtRef.current = null;
        chatFetchedAtRef.current = null;
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      subscription.unsubscribe();
    };
  }, [isAuthRoute]);

  // Initialize profile & Global Location in a separate effect watching authUser?.id
  const authUserId = authUser?.id ?? null;
  useEffect(() => {
    if (
      isAuthRoute ||
      !authUserId ||
      locationInitializedForUserRef.current === authUserId
    ) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const initLocation = async () => {
      try {
        const localSaved = readLocationFromLocalStorage();
        if (localSaved) {
          setLocation(localSaved);
        }

        const profile = await loadProfile(false, signal);
        if (signal.aborted) return;

        const currentUser = authUserRef.current;
        const savedLabel =
          profile?.farmLocation?.trim() || currentUser?.farmLocation?.trim() || "";
        const savedLat = profile?.farmLat ?? currentUser?.farmLat ?? null;
        const savedLon = profile?.farmLon ?? currentUser?.farmLon ?? null;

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
          locationInitializedForUserRef.current = authUserId;
          saveLocationToLocalStorage(resolved);
          setLocation(resolved);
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
            locationInitializedForUserRef.current = authUserId;
            saveLocationToLocalStorage(resolved);
            setLocation(resolved);
            return;
          }
        }

        if (localSaved) {
          locationInitializedForUserRef.current = authUserId;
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

        locationInitializedForUserRef.current = authUserId;
        saveLocationToLocalStorage(resolved);
        setLocation(resolved);
      } catch {
        // Ignore unexpected startup errors; default/cached location stays active
      } finally {
        if (!signal.aborted) {
          setLocationReady(true);
        }
      }
    };

    void initLocation();
    return () => {
      controller.abort();
    };
  }, [isAuthRoute, authUserId, loadProfile]);

  const loadWeatherForCoords = useCallback(
    async (
      lat: number,
      lon: number,
      lang: Language,
      signal?: AbortSignal,
      force = false
    ) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const res = await fetch(
          `/api/weather?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}&lang=${lang}`,
          { cache: force ? "no-store" : "default", signal }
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
    await loadWeatherForCoords(
      location.lat,
      location.lon,
      language,
      undefined,
      true
    );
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

      if (!force) {
        if (
          mandiFilterKeyRef.current === filterKey &&
          isFresh(mandiFetchedAtRef.current)
        ) {
          return;
        }
        const lruHit = mandiLookupLruCache.get(
          `mandi:${filterKey}`
        ) as MandiPricesResponse | undefined;
        if (lruHit) {
          mandiFiltersRef.current = target;
          setMandiFilters(target);
          setMandiData(lruHit);
          mandiFetchedAtRef.current = Date.now();
          mandiFilterKeyRef.current = filterKey;
          return;
        }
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
          cache: force ? "no-store" : "default",
          signal,
        });
        const json = (await res.json().catch(() => ({}))) as MandiPricesResponse & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load live mandi prices.");
        }
        setMandiData(json);
        mandiLookupLruCache.set(`mandi:${filterKey}`, json);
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

  // Automatic tab-switch fetching for History & Chat with AbortController
  const loadScans = useCallback(
    async (force = false, signal?: AbortSignal) => {
      const userId = authUserRef.current?.id;
      if (!userId) return;
      const localMirrored = await loadLocalLeafScans(userId);
      if (signal?.aborted) return;

      if (localMirrored.length > 0 || !hasHydratedScansRef.current) {
        const seeded = mergeScans(savedScansRef.current, localMirrored);
        savedScansRef.current = seeded;
        hasHydratedScansRef.current = true;
        setSavedScans(seeded);
      }
      if (!force && isFresh(scansFetchedAtRef.current)) return;

      setScansLoading(true);
      setScansError(null);
      setStorageSyncStatus("syncing");
      try {
        const res = await fetch("/api/scans", { cache: "no-store", signal });
        if (res.status === 401) {
          const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
          void forceLocalLogoutRef.current?.(
            mapServerReasonToLogoutReason(errJson.reason)
          );
          return;
        }
        const json = (await res.json().catch(() => ({}))) as {
          scans?: ScanHistoryRow[];
          savedToCloud?: boolean;
          cloudError?: string;
          tableMissing?: boolean;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load scan history.");
        }
        const remote = (json.scans ?? []).map(mapScanRow);
        const latestLocal = await loadLocalLeafScans(userId);
        if (signal?.aborted) return;
        const merged = mergeScans(
          remote,
          mergeScans(savedScansRef.current, latestLocal)
        );
        hasHydratedScansRef.current = true;
        savedScansRef.current = merged;
        setSavedScans(merged);
        writeLocalScans(userId, merged);
        scansFetchedAtRef.current = Date.now();

        if (json.tableMissing || json.savedToCloud === false) {
          setStorageSyncStatus("local_only");
          setStorageSyncError(json.cloudError || "Supabase table missing");
        } else {
          setStorageSyncStatus("synced");
          setStorageSyncError(null);
        }
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load scan history.";
        setScansError(msg);
        setStorageSyncStatus("local_only");
        setStorageSyncError(msg);
        if (localMirrored.length === 0) {
          showError(`Scan history load failed: ${msg}`);
        }
      } finally {
        if (!signal?.aborted) setScansLoading(false);
      }
    },
    [showError]
  );

  const loadChatHistory = useCallback(
    async (force = false, signal?: AbortSignal) => {
      const userId = authUserRef.current?.id;
      if (!userId) return;
      const idbSessions = await loadLocalChatSessions(userId);
      if (signal?.aborted) return;
      const lsSessions = readLocalSessions(userId);
      const combinedLocal = mergeSessions(idbSessions, lsSessions);

      if (combinedLocal.length > 0 || !hasHydratedChatSessionsRef.current) {
        const seeded = mergeSessions(chatSessionsRef.current, combinedLocal);
        chatSessionsRef.current = seeded;
        hasHydratedChatSessionsRef.current = true;
        setChatSessions(seeded);
      }
      if (!force && isFresh(chatFetchedAtRef.current)) return;

      setChatLoading(true);
      setChatLoadError(null);
      setStorageSyncStatus("syncing");
      try {
        const res = await fetch("/api/agronomist/history", {
          cache: "no-store",
          signal,
        });
        if (res.status === 401) {
          const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
          void forceLocalLogoutRef.current?.(
            mapServerReasonToLogoutReason(errJson.reason)
          );
          return;
        }
        const json = (await res.json().catch(() => ({}))) as {
          sessions?: ChatSession[];
          savedToCloud?: boolean;
          cloudError?: string;
          tableMissing?: boolean;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load chat history.");
        }
        const merged = mergeSessions(
          json.sessions ?? [],
          mergeSessions(chatSessionsRef.current, combinedLocal)
        );
        hasHydratedChatSessionsRef.current = true;
        chatSessionsRef.current = merged;
        setChatSessions(merged);
        writeLocalSessions(userId, merged);

        if (json.tableMissing || json.savedToCloud === false) {
          setStorageSyncStatus("local_only");
          setStorageSyncError(json.cloudError || "Supabase table missing");
        } else {
          setStorageSyncStatus("synced");
          setStorageSyncError(null);
        }

        // Fallback to legacy single-stream chat_messages if no sessions yet -> wrap into a real ChatSession so rail never says "No saved chats yet"
        if (merged.length === 0) {
          const legacyRes = await fetch("/api/chat-history", {
            cache: "no-store",
            signal,
          }).catch(() => null);
          if (legacyRes?.ok) {
            const legacyJson = (await legacyRes.json().catch(() => ({}))) as {
              messages?: ChatMessageRow[];
            };
            const legacyMsgs = (legacyJson.messages ?? []).map(mapChatRow);
            if (legacyMsgs.length > 0) {
              const firstUserMsg = legacyMsgs.find((m) => m.role === "user");
              const legacyTitle = firstUserMsg?.content.trim()
                ? firstUserMsg.content.trim().slice(0, 46)
                : "Agronomist Chat";
              const fallbackId = createSafeUUID();
              const wrappedSession: ChatSession = {
                id: fallbackId,
                title: legacyTitle,
                language: chatLanguageRef.current,
                messages: legacyMsgs,
                pinned: false,
                createdAt: legacyMsgs[0]?.timestamp || new Date().toISOString(),
                updatedAt:
                  legacyMsgs[legacyMsgs.length - 1]?.timestamp ||
                  new Date().toISOString(),
              };
              chatSessionsRef.current = [wrappedSession];
              setChatSessions([wrappedSession]);
              setActiveChatSessionId(fallbackId);
              setChatMessages(legacyMsgs);
              writeLocalSessions(userId, [wrappedSession]);
            }
          }
        }
        chatFetchedAtRef.current = Date.now();
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load chat history.";
        setChatLoadError(msg);
        setStorageSyncStatus("local_only");
        setStorageSyncError(msg);
        if (combinedLocal.length === 0) {
          showError(`Chat history load failed: ${msg}`);
        }
      } finally {
        if (!signal?.aborted) setChatLoading(false);
      }
    },
    [showError]
  );

  const loadKhataEntries = useCallback(
    async (force = false, signal?: AbortSignal) => {
      const userId = authUserRef.current?.id;
      if (!userId) return;
      const localMirrored = await loadLocalKhataEntries(userId);
      if (signal?.aborted) return;

      if (localMirrored.length > 0 || !hasHydratedKhataRef.current) {
        const seeded = mergeKhataEntries(khataEntriesRef.current, localMirrored);
        khataEntriesRef.current = seeded;
        hasHydratedKhataRef.current = true;
        setKhataEntries(seeded);
      }
      if (!force && isFresh(khataFetchedAtRef.current)) return;

      setKhataLoading(true);
      setKhataError(null);
      try {
        const res = await fetch("/api/khata", { cache: "no-store", signal });
        if (res.status === 401) {
          const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
          void forceLocalLogoutRef.current?.(
            mapServerReasonToLogoutReason(errJson.reason)
          );
          return;
        }
        const json = (await res.json().catch(() => ({}))) as {
          entries?: FarmKhataEntry[];
          savedToCloud?: boolean;
          tableMissing?: boolean;
          cloudError?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Failed to load Farm Khata ledger.");
        }
        const latestLocal = await loadLocalKhataEntries(userId);
        if (signal?.aborted) return;
        const merged = mergeKhataEntries(
          json.entries ?? [],
          mergeKhataEntries(khataEntriesRef.current, latestLocal)
        );
        hasHydratedKhataRef.current = true;
        khataEntriesRef.current = merged;
        setKhataEntries(merged);
        void saveLocalKhataEntries(userId, merged);
        khataFetchedAtRef.current = Date.now();
      } catch (err) {
        if (isAbortError(err)) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to load Farm Khata ledger.";
        setKhataError(msg);
      } finally {
        if (!signal?.aborted) setKhataLoading(false);
      }
    },
    []
  );

  // Hydrate saved chat, leaf scan & Farm Khata histories as soon as authUser is ready
  useEffect(() => {
    if (isAuthRoute || !authUserId) return;
    const controller = new AbortController();
    void Promise.all([
      loadChatHistory(false, controller.signal),
      loadScans(false, controller.signal),
      loadKhataEntries(false, controller.signal),
    ]);
    return () => {
      controller.abort();
    };
  }, [isAuthRoute, authUserId, loadChatHistory, loadKhataEntries, loadScans]);
  useEffect(() => {
    if (isAuthRoute || !authUser) return;
    const controller = new AbortController();
    const { signal } = controller;

    const activateTabData = async () => {
      if (activeTab === "history") {
        await Promise.all([
          loadProfile(false, signal),
          loadScans(false, signal),
        ]);
      } else if (activeTab === "scanner") {
        await loadScans(false, signal);
      } else if (activeTab === "chat") {
        await loadChatHistory(false, signal);
      } else if (activeTab === "khata") {
        await loadKhataEntries(false, signal);
      }
    };

    void activateTabData();
    return () => {
      controller.abort();
    };
  }, [isAuthRoute, activeTab, authUser, loadChatHistory, loadKhataEntries, loadProfile, loadScans]);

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
        const cleanPhone = (profile.phone ?? "").trim();

        const [apiRes, authUpdate] = await Promise.all([
          fetch("/api/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...profile,
              fullName: cleanFullName,
              farmLocation: cleanLocation,
              phone: cleanPhone,
            }),
          }),
          supabase.auth.updateUser({
            data: {
              full_name: cleanFullName,
              farm_location: cleanLocation,
              farm_lat: profile.farmLat ?? null,
              farm_lon: profile.farmLon ?? null,
              phone: cleanPhone,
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
          phone: cleanPhone,
          avatarUrl: profile.avatarUrl ?? profileRef.current.avatarUrl ?? null,
          createdAt: profile.createdAt ?? profileRef.current.createdAt,
        };
        profileRef.current = updated;
        profileFetchedAtRef.current = Date.now();
        setFarmProfile(updated);
        const syncedCrop: ActiveCropState = {
          cropId: inferCropId(updated.primaryCrop),
          stageKey: inferStageKey(updated.cropStage),
          sowingDate: activeCropRef.current.sowingDate,
          updatedAt: new Date().toISOString(),
        };
        activeCropRef.current = syncedCrop;
        setActiveCrop(syncedCrop);
        saveActiveCropToLocalStorage(syncedCrop);
        setAuthUser((prev) =>
          prev
            ? {
                ...prev,
                fullName: cleanFullName,
                farmLocation: cleanLocation,
                farmLat: profile.farmLat ?? null,
                farmLon: profile.farmLon ?? null,
                phone: cleanPhone,
              }
            : prev
        );
        setLanguageState(profile.preferredLanguage);
        saveLanguageToLocalStorage(profile.preferredLanguage);
        userChangedLangRef.current = true;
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

  const uploadAvatar = useCallback(
    async (file: File): Promise<boolean> => {
      if (!authUser) return false;
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/profile/avatar", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json().catch(() => ({}))) as {
          avatarUrl?: string;
          error?: string;
        };
        if (!res.ok || !data.avatarUrl) {
          showError(data.error || "Failed to upload profile photo.");
          return false;
        }

        const nextUrl = data.avatarUrl;
        profileRef.current = { ...profileRef.current, avatarUrl: nextUrl };
        profileFetchedAtRef.current = Date.now();
        setFarmProfile((prev) => ({ ...prev, avatarUrl: nextUrl }));
        setAuthUser((prev) => (prev ? { ...prev, avatarUrl: nextUrl } : prev));
        showToast("Profile photo updated", "success");
        return true;
      } catch (err) {
        showError(
          err instanceof Error ? err.message : "Failed to upload profile photo."
        );
        return false;
      }
    },
    [authUser, showError, showToast]
  );

  const removeAvatar = useCallback(async (): Promise<boolean> => {
    if (!authUser) return false;
    try {
      const res = await fetch("/api/profile/avatar", {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        showError(data.error || "Failed to remove profile photo.");
        return false;
      }

      profileRef.current = { ...profileRef.current, avatarUrl: null };
      profileFetchedAtRef.current = Date.now();
      setFarmProfile((prev) => ({ ...prev, avatarUrl: null }));
      setAuthUser((prev) => (prev ? { ...prev, avatarUrl: null } : prev));
      showToast("Profile photo removed", "info");
      return true;
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to remove profile photo."
      );
      return false;
    }
  }, [authUser, showError, showToast]);

  const updateActiveCrop = useCallback(
    (next: Partial<ActiveCropState>) => {
      const merged: ActiveCropState = {
        ...activeCropRef.current,
        ...next,
        updatedAt: new Date().toISOString(),
      };
      activeCropRef.current = merged;
      setActiveCrop(merged);
      saveActiveCropToLocalStorage(merged);

      const nextProfile: FarmProfile = {
        ...profileRef.current,
        primaryCrop: CROP_PROFILE_NAME_EN[merged.cropId],
        cropStage: STAGE_PROFILE_NAME_EN[merged.stageKey],
      };
      profileRef.current = nextProfile;
      setFarmProfile(nextProfile);

      if (authUserRef.current) {
        void fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nextProfile),
        }).catch(() => {});
      }

      const tr = createTranslator(language);
      showToast(
        tr("cropStage.updatedToast", {
          crop: tr(`cropStage.crop_${merged.cropId}`),
          stage: tr(`cropStage.stage_${merged.stageKey}`),
        }),
        "success"
      );
    },
    [language, showToast]
  );

  const advanceCropStage = useCallback(() => {
    const currIdx = CROP_STAGE_ORDER.indexOf(activeCropRef.current.stageKey);
    const nextStage =
      CROP_STAGE_ORDER[(currIdx + 1) % CROP_STAGE_ORDER.length];
    updateActiveCrop({ stageKey: nextStage, sowingDate: "" });
  }, [updateActiveCrop]);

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

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback(
    (lang: Language) => {
      userChangedLangRef.current = true;
      saveLanguageToLocalStorage(lang);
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

  const recordCompletedScan = useCallback((report: DiagnosisReport) => {
    const userId = authUserRef.current?.id;
    const normalized: DiagnosisReport = {
      ...report,
      updatedAt: report.updatedAt || report.timestamp || new Date().toISOString(),
      title:
        report.title ||
        `${report.cropName} — ${report.diseaseName}`.slice(0, 80),
      thumbnailUrl: report.thumbnailUrl || report.imageDataUrl || "",
    };
    const next = sortScans([
      normalized,
      ...savedScansRef.current.filter((item) => item.id !== normalized.id),
    ]);
    hasHydratedScansRef.current = true;
    savedScansRef.current = next;
    setSavedScans(next);
    writeLocalScans(userId, next);
    scansFetchedAtRef.current = Date.now();
  }, []);

  const saveScan = useCallback(
    async (report: DiagnosisReport): Promise<boolean> => {
      const userId = authUserRef.current?.id ?? authUser?.id;
      if (!userId) return false;

      // Immediately persist in state + IndexedDB mirror so scan is never lost
      recordCompletedScan(report);

      try {
        const ok = await ensureAuthSession();
        if (!ok) {
          setStorageSyncStatus("local_only");
          return false;
        }

        const res = await fetch("/api/scans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(report),
        });
        if (res.status === 401) {
          const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
          void forceLocalLogoutRef.current?.(
            mapServerReasonToLogoutReason(errJson.reason)
          );
          return false;
        }
        const data = (await res.json().catch(() => ({}))) as {
          scan?: ScanHistoryRow;
          savedToCloud?: boolean;
          cloudError?: string;
          error?: string;
        };

        if (!res.ok || data.savedToCloud === false) {
          const reason = data.cloudError || data.error || "Cloud sync failed";
          console.warn("[saveScan] Cloud upsert returned non-OK:", reason);
          setStorageSyncStatus("local_only");
          setStorageSyncError(reason);
          return false;
        }

        const savedItem = data.scan ? mapScanRow(data.scan) : report;
        recordCompletedScan({
          ...savedItem,
          imageDataUrl: savedItem.imageDataUrl || report.imageDataUrl,
          thumbnailUrl: savedItem.thumbnailUrl || report.thumbnailUrl,
        });
        setStorageSyncStatus("synced");
        setStorageSyncError(null);
        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Cloud sync exception";
        console.warn("[saveScan] Cloud upsert exception:", msg);
        setStorageSyncStatus("local_only");
        setStorageSyncError(msg);
        return false;
      }
    },
    [authUser, ensureAuthSession, recordCompletedScan]
  );

  const renameScan = useCallback((id: string, newTitle: string) => {
    const cleanTitle = newTitle.trim().slice(0, 80);
    if (!cleanTitle) return;
    const userId = authUserRef.current?.id;
    const target = savedScansRef.current.find((s) => s.id === id);
    if (!target) return;

    const nowIso = new Date().toISOString();
    const updated: DiagnosisReport = {
      ...target,
      title: cleanTitle,
      updatedAt: nowIso,
    };
    const next = sortScans(
      savedScansRef.current.map((s) => (s.id === id ? updated : s))
    );
    hasHydratedScansRef.current = true;
    savedScansRef.current = next;
    setSavedScans(next);
    writeLocalScans(userId, next);

    if (userId) {
      void fetch(`/api/scans/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleanTitle }),
      }).catch(() => {});
    }
  }, []);

  const togglePinScan = useCallback((id: string) => {
    const userId = authUserRef.current?.id;
    const target = savedScansRef.current.find((s) => s.id === id);
    if (!target) return;

    const nextPinned = !Boolean(target.pinned);
    const nowIso = new Date().toISOString();
    const updated: DiagnosisReport = {
      ...target,
      pinned: nextPinned,
      updatedAt: nowIso,
    };
    const next = sortScans(
      savedScansRef.current.map((s) => (s.id === id ? updated : s))
    );
    hasHydratedScansRef.current = true;
    savedScansRef.current = next;
    setSavedScans(next);
    writeLocalScans(userId, next);

    if (userId) {
      void fetch(`/api/scans/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: nextPinned }),
      }).catch(() => {});
    }
  }, []);

  const deleteScan = useCallback(
    async (id: string) => {
      const userId = authUserRef.current?.id ?? authUser?.id;
      if (!userId) return;

      const next = savedScansRef.current.filter((item) => item.id !== id);
      hasHydratedScansRef.current = true;
      savedScansRef.current = next;
      setSavedScans(next);
      writeLocalScans(userId, next);

      const tr = createTranslator(language);
      showToast(tr.scanner.scanDeletedToast, "info");

      try {
        const res = await fetch(`/api/scans/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          console.warn("[deleteScan] Cloud delete non-OK:", data.error);
        }
      } catch (err) {
        console.warn("[deleteScan] Cloud delete exception:", err);
      }
    },
    [authUser, language, showToast]
  );

  const clearAllScans = useCallback(async () => {
    const userId = authUserRef.current?.id ?? authUser?.id;
    if (!userId) return;

    hasHydratedScansRef.current = true;
    savedScansRef.current = [];
    setSavedScans([]);
    writeLocalScans(userId, []);

    try {
      await fetch("/api/scans?all=1", { method: "DELETE" });
    } catch {
      // Ignore network errors
    }
  }, [authUser]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_CHAT_TRANS_KEY, JSON.stringify(chatTranslations));
    } catch {
      // Ignore storage errors
    }
  }, [chatTranslations]);

  const setChatLanguage = useCallback((lang: Language) => {
    chatLanguageRef.current = lang;
    saveChatLanguageToLocalStorage(lang);
    saveChatLanguageOverride(lang);
    setChatLanguageState(lang);
  }, []);

  const syncChatLanguageToLoginLanguage = useCallback(
    (explicitLang?: Language) => {
      const target = explicitLang ?? readLanguageFromLocalStorage() ?? language;
      clearChatLanguageOverride();
      chatLanguageRef.current = target;
      saveChatLanguageToLocalStorage(target);
      setChatLanguageState(target);
    },
    [language]
  );

  const persistChatSessionState = useCallback(
    (sessionId: string, messagesToSave: ChatMessage[], langToSave: Language) => {
      const userId = authUserRef.current?.id;
      if (messagesToSave.length === 0) return;

      const resolvedId = sessionId || createSafeUUID();
      const firstUser = messagesToSave.find((m) => m.role === "user");
      const rawTitle = firstUser?.content.trim() || "Agronomist Chat";
      const fallbackTitle =
        rawTitle.length > 46 ? `${rawTitle.slice(0, 46).trim()}...` : rawTitle;
      const nowIso = new Date().toISOString();

      const existingFromRef = chatSessionsRef.current.find(
        (s) => s.id === resolvedId
      );
      const updatedSession: ChatSession = {
        id: resolvedId,
        title: existingFromRef?.title || fallbackTitle,
        language: langToSave,
        messages: messagesToSave,
        pinned: existingFromRef?.pinned ?? false,
        createdAt: existingFromRef?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      hasHydratedChatSessionsRef.current = true;
      setChatSessions((prev) => {
        const existing = prev.find((s) => s.id === resolvedId);
        const mergedSession: ChatSession = existing
          ? {
              ...updatedSession,
              title: existing.title || updatedSession.title,
              pinned: existing.pinned ?? updatedSession.pinned,
              createdAt: existing.createdAt || updatedSession.createdAt,
            }
          : updatedSession;
        const next = sortSessions([
          mergedSession,
          ...prev.filter((s) => s.id !== resolvedId),
        ]);
        chatSessionsRef.current = next;
        writeLocalSessions(userId, next);
        return next;
      });

      if (userId) {
        void fetch("/api/agronomist/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedSession),
        })
          .then(async (r) => {
            const j = (await r.json().catch(() => ({}))) as {
              savedToCloud?: boolean;
              cloudError?: string;
            };
            if (!r.ok || j.savedToCloud === false) {
              setStorageSyncStatus("local_only");
              setStorageSyncError(j.cloudError || "Cloud sync pending");
            } else {
              setStorageSyncStatus("synced");
              setStorageSyncError(null);
            }
          })
          .catch(() => {
            setStorageSyncStatus("local_only");
          });
      }
    },
    []
  );

  const setChatDraft = useCallback(
    (val: string | ((prev: string) => string)) => {
      setChatDraftState((prev) => {
        const next = typeof val === "function" ? val(prev) : val;
        try {
          if (next) sessionStorage.setItem("agrismart_chat_draft_v1", next);
          else sessionStorage.removeItem("agrismart_chat_draft_v1");
        } catch {
          // Ignore sessionStorage restrictions
        }
        return next;
      });
    },
    []
  );

  const startNewChat = useCallback(() => {
    const newId = createSafeUUID();
    setActiveChatSessionId(newId);
    setChatMessages([]);
    setChatHiddenBeforeIso(null);
    setChatError(null);
    setPendingRetryChat(null);
    try {
      sessionStorage.removeItem("agrismart_chat_cutoff_v1");
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, []);

  const loadChatSession = useCallback(
    (sessionId: string) => {
      const target = chatSessionsRef.current.find((s) => s.id === sessionId);
      if (!target) return;
      setActiveChatSessionId(target.id);
      setChatMessages(target.messages);
      setChatHiddenBeforeIso(null);
      setChatError(null);
      setPendingRetryChat(null);
    },
    []
  );

  const renameChatSession = useCallback(
    (sessionId: string, newTitle: string) => {
      const cleanTitle = newTitle.trim().slice(0, 80);
      if (!cleanTitle) return;
      const userId = authUserRef.current?.id;
      const target = chatSessionsRef.current.find((s) => s.id === sessionId);
      if (!target) return;

      const nowIso = new Date().toISOString();
      const updatedSession: ChatSession = {
        ...target,
        title: cleanTitle,
        updatedAt: nowIso,
      };
      const next = sortSessions(
        chatSessionsRef.current.map((s) =>
          s.id === sessionId ? updatedSession : s
        )
      );
      hasHydratedChatSessionsRef.current = true;
      chatSessionsRef.current = next;
      setChatSessions(next);
      writeLocalSessions(userId, next);

      if (userId) {
        void fetch(`/api/agronomist/history/${encodeURIComponent(sessionId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: cleanTitle }),
        }).catch(() => {});
      }
    },
    []
  );

  const togglePinChatSession = useCallback((sessionId: string) => {
    const userId = authUserRef.current?.id;
    const target = chatSessionsRef.current.find((s) => s.id === sessionId);
    if (!target) return;

    const nextPinned = !Boolean(target.pinned);
    const nowIso = new Date().toISOString();
    const updatedSession: ChatSession = {
      ...target,
      pinned: nextPinned,
      updatedAt: nowIso,
    };
    const next = sortSessions(
      chatSessionsRef.current.map((s) =>
        s.id === sessionId ? updatedSession : s
      )
    );
    hasHydratedChatSessionsRef.current = true;
    chatSessionsRef.current = next;
    setChatSessions(next);
    writeLocalSessions(userId, next);

    if (userId) {
      void fetch(`/api/agronomist/history/${encodeURIComponent(sessionId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: nextPinned }),
      }).catch(() => {});
    }
  }, []);

  const deleteChatSession = useCallback(
    async (sessionId: string): Promise<ChatSession | null> => {
      const userId = authUserRef.current?.id;
      const target =
        chatSessionsRef.current.find((s) => s.id === sessionId) ?? null;

      const next = chatSessionsRef.current.filter((s) => s.id !== sessionId);
      hasHydratedChatSessionsRef.current = true;
      chatSessionsRef.current = next;
      setChatSessions(next);
      writeLocalSessions(userId, next);

      if (activeChatSessionId === sessionId) {
        setActiveChatSessionId(createSafeUUID());
        setChatMessages([]);
      }

      if (userId) {
        void fetch(
          `/api/agronomist/history/${encodeURIComponent(sessionId)}`,
          {
            method: "DELETE",
          }
        ).catch(() => {});
      }

      return target;
    },
    [activeChatSessionId]
  );

  const restoreDeletedChatSession = useCallback(async (session: ChatSession) => {
    const userId = authUserRef.current?.id;
    const next = mergeSessions([session], chatSessionsRef.current);
    hasHydratedChatSessionsRef.current = true;
    chatSessionsRef.current = next;
    setChatSessions(next);
    writeLocalSessions(userId, next);
    if (userId) {
      void fetch("/api/agronomist/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session),
      }).catch(() => {});
    }
  }, []);

  const clearAllChatSessions = useCallback(async () => {
    const userId = authUserRef.current?.id;
    hasHydratedChatSessionsRef.current = true;
    chatSessionsRef.current = [];
    setChatSessions([]);
    writeLocalSessions(userId, []);
    setActiveChatSessionId(createSafeUUID());
    setChatMessages([]);
    setChatHiddenBeforeIso(null);
    setChatTranslations({ en: {}, hi: {}, bn: {} });
    setChatDraft("");
    try {
      sessionStorage.removeItem("agrismart_chat_cutoff_v1");
    } catch {
      // Ignore
    }
    if (userId) {
      await fetch("/api/agronomist/history", { method: "DELETE" }).catch(
        () => {}
      );
    }
  }, [setChatDraft]);

  const executeChatCompletion = useCallback(
    async (
      messageText: string,
      historySnapshot: { role: "user" | "assistant"; content: string }[],
      targetSessionId: string,
      priorMessages: ChatMessage[]
    ) => {
      if (!authUser) return;
      const activeChatLang = chatLanguageRef.current;
      setChatSending(true);
      setChatError(null);
      try {
        const liveCrop = activeCropRef.current;
        const stageMetrics = computeCropStageMetrics(
          liveCrop.cropId,
          liveCrop.stageKey,
          liveCrop.sowingDate
        );
        const tr = createTranslator(activeChatLang);
        const liveCropLabel = tr.cropStage[`crop_${liveCrop.cropId}`];
        const liveStageLabel =
          tr.cropStage[`stage_${stageMetrics.effectiveStage}`];
        const userFirstName =
          profileRef.current.fullName?.trim() ||
          authUserRef.current?.fullName?.trim() ||
          "";
        const resolvedLocStr =
          location.label ||
          [location.city, location.state].filter(Boolean).join(", ");
        const res = await fetch("/api/agronomist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: messageText,
            history: historySnapshot,
            language: getTargetLanguageLabel(activeChatLang),
            userName: userFirstName,
            location: resolvedLocStr,
            locationName: resolvedLocStr,
            activeCrop: liveCropLabel,
            activeStage: liveStageLabel,
            cropDay: stageMetrics.daysElapsed,
            totalCropDays: stageMetrics.totalDays,
            soilType: profileRef.current.soilType || undefined,
            farmAcreage: profileRef.current.acreage || undefined,
            weather: weather
              ? {
                  tempC: Math.round(weather.currentTemp),
                  rainProb: Math.round(weather.rainRiskPercent),
                  humidity: Math.round(weather.humidity),
                  windKmh: Math.round(weather.windKmh),
                }
              : undefined,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          reply?: string;
          error?: string;
          reason?: string;
        };
        if (res.status === 401) {
          void forceLocalLogoutRef.current?.(
            mapServerReasonToLogoutReason(data.reason)
          );
          return;
        }
        if (!res.ok || !data.reply) {
          throw new Error(
            data.error || "AI servers are briefly busy—please click Retry"
          );
        }

        const aiMsg: ChatMessage = {
          id: createSafeUUID(),
          role: "assistant",
          content: data.reply,
          timestamp: new Date().toISOString(),
        };

        void fetch("/api/chat-history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(aiMsg),
        }).catch(() => {});

        const nextMessages = [...priorMessages, aiMsg];
        setPendingRetryChat(null);
        setChatMessages(nextMessages);
        persistChatSessionState(targetSessionId, nextMessages, activeChatLang);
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
      location.city,
      location.label,
      location.state,
      persistChatSessionState,
      showError,
      weather,
    ]
  );

  const sendChatMessage = useCallback(
    async (text: string, contextTag?: string) => {
      const trimmed = text.trim();
      if (!trimmed || chatSending || !authUser) return;

      const activeChatLang = chatLanguageRef.current;
      const sessionId = activeChatSessionId || createSafeUUID();
      if (!activeChatSessionId) {
        setActiveChatSessionId(sessionId);
      }

      const userMsg: ChatMessage = {
        id: createSafeUUID(),
        role: "user",
        content: trimmed,
        timestamp: new Date().toISOString(),
        contextTag,
      };

      const visibleHistory = chatHiddenBeforeIso
        ? chatMessages.filter((m) => m.timestamp >= chatHiddenBeforeIso)
        : chatMessages;
      const nextMessages = [...visibleHistory, userMsg];
      const historySnapshot = nextMessages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setChatMessages(nextMessages);
      setChatError(null);
      persistChatSessionState(sessionId, nextMessages, activeChatLang);

      void fetch("/api/chat-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userMsg),
      }).catch(() => {});

      await executeChatCompletion(
        trimmed,
        historySnapshot,
        sessionId,
        nextMessages
      );
    },
    [
      activeChatSessionId,
      authUser,
      chatHiddenBeforeIso,
      chatMessages,
      chatSending,
      executeChatCompletion,
      persistChatSessionState,
    ]
  );

  const retryLastChatMessage = useCallback(async () => {
    if (!pendingRetryChat || chatSending) return;
    await executeChatCompletion(
      pendingRetryChat.message,
      pendingRetryChat.historySnapshot,
      activeChatSessionId,
      chatMessages
    );
  }, [
    activeChatSessionId,
    chatMessages,
    chatSending,
    executeChatCompletion,
    pendingRetryChat,
  ]);

  const clearChatHistory = useCallback(async () => {
    await clearAllChatSessions();
  }, [clearAllChatSessions]);

  const askFollowUpInChat = useCallback(
    (report: DiagnosisReport) => {
      const targetLang = chatLanguageRef.current;
      const orgSummary = report.organicTreatment?.slice(0, 2).join("; ");
      const chemSummary = report.chemicalTreatment?.steps?.slice(0, 2).join("; ");
      const treatmentNote = [orgSummary, chemSummary].filter(Boolean).join(" | ");
      const prompt =
        targetLang === "hi"
          ? `मेरी ${report.cropName} की पत्ती की जांच में "${report.diseaseName}" (${report.confidence}% विश्वसनीयता, गंभीरता: ${report.severity}) मिला है।${treatmentNote ? ` सुझाया गया उपचार: ${treatmentNote}।` : ""} इस सप्ताह मुझे तुरंत कौन-से जैविक, रासायनिक और मौसम-सुरक्षित कदम उठाने चाहिए?`
          : targetLang === "bn"
            ? `আমার ${report.cropName} পাতার পরীক্ষায় "${report.diseaseName}" (${report.confidence}% নির্ভরযোগ্যতা, তীব্রতা: ${report.severity}) শনাক্ত হয়েছে।${treatmentNote ? ` প্রস্তাবিত চিকিৎসা: ${treatmentNote}।` : ""} এই সপ্তাহে আমার কোন জৈব, রাসায়নিক ও আবহাওয়া-নিরাপদ পদক্ষেপ নেওয়া উচিত?`
            : `My ${report.cropName} leaf scan detected "${report.diseaseName}" (${report.confidence}% confidence, ${report.severity} severity).${treatmentNote ? ` Current recorded treatment: ${treatmentNote}.` : ""} What immediate organic, chemical, and weather-safe steps should I take this week?`;
      setActiveTab("chat");
      void sendChatMessage(prompt, `${report.cropName} • ${report.diseaseName}`);
    },
    [sendChatMessage, setActiveTab]
  );

  const addKhataEntry = useCallback(
    async (
      entryInput: Omit<FarmKhataEntry, "id" | "createdAt" | "updatedAt">
    ): Promise<FarmKhataEntry | null> => {
      const userId = authUserRef.current?.id ?? authUser?.id;
      const nowIso = new Date().toISOString();
      const newEntry: FarmKhataEntry = {
        ...entryInput,
        id: createSafeUUID(),
        userId: userId ?? undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const next = sortKhataEntries([newEntry, ...khataEntriesRef.current]);
      hasHydratedKhataRef.current = true;
      khataEntriesRef.current = next;
      setKhataEntries(next);
      if (userId) {
        void saveLocalKhataEntries(userId, next);
      }

      if (userId) {
        try {
          const res = await fetch("/api/khata", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newEntry),
          });
          if (res.status === 401) {
            const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
            void forceLocalLogoutRef.current?.(
              mapServerReasonToLogoutReason(errJson.reason)
            );
            return newEntry;
          }
          const json = (await res.json().catch(() => ({}))) as {
            entry?: FarmKhataEntry;
          };
          if (json.entry) {
            const synced = sortKhataEntries([
              json.entry,
              ...khataEntriesRef.current.filter((e) => e.id !== newEntry.id),
            ]);
            khataEntriesRef.current = synced;
            setKhataEntries(synced);
            void saveLocalKhataEntries(userId, synced);
            return json.entry;
          }
        } catch {
          // Local IndexedDB entry already persisted
        }
      }
      return newEntry;
    },
    [authUser]
  );

  const updateKhataEntry = useCallback(
    async (
      id: string,
      patch: Partial<Omit<FarmKhataEntry, "id" | "createdAt">>
    ): Promise<FarmKhataEntry | null> => {
      const userId = authUserRef.current?.id ?? authUser?.id;
      const existing = khataEntriesRef.current.find((item) => item.id === id);
      if (!existing) return null;

      const nowIso = new Date().toISOString();
      const updatedEntry: FarmKhataEntry = {
        ...existing,
        ...patch,
        id,
        updatedAt: nowIso,
      };

      const next = sortKhataEntries(
        khataEntriesRef.current.map((item) =>
          item.id === id ? updatedEntry : item
        )
      );
      hasHydratedKhataRef.current = true;
      khataEntriesRef.current = next;
      setKhataEntries(next);
      if (userId) {
        void saveLocalKhataEntries(userId, next);
      }

      if (userId) {
        try {
          const res = await fetch(`/api/khata/${encodeURIComponent(id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedEntry),
          });
          if (res.status === 401) {
            const errJson = (await res.json().catch(() => ({}))) as { reason?: string };
            void forceLocalLogoutRef.current?.(
              mapServerReasonToLogoutReason(errJson.reason)
            );
            return updatedEntry;
          }
          const json = (await res.json().catch(() => ({}))) as {
            entry?: FarmKhataEntry;
          };
          if (json.entry) {
            const synced = sortKhataEntries(
              khataEntriesRef.current.map((item) =>
                item.id === id ? json.entry! : item
              )
            );
            khataEntriesRef.current = synced;
            setKhataEntries(synced);
            void saveLocalKhataEntries(userId, synced);
            return json.entry;
          }
        } catch {
          // Local IndexedDB entry already updated
        }
      }
      return updatedEntry;
    },
    [authUser]
  );

  const deleteKhataEntry = useCallback(
    async (id: string) => {
      const userId = authUserRef.current?.id ?? authUser?.id;
      const next = khataEntriesRef.current.filter((item) => item.id !== id);
      hasHydratedKhataRef.current = true;
      khataEntriesRef.current = next;
      setKhataEntries(next);
      if (userId) {
        void saveLocalKhataEntries(userId, next);
        void fetch(`/api/khata/${encodeURIComponent(id)}`, {
          method: "DELETE",
        }).catch(() => {});
      }
    },
    [authUser]
  );

  const clearAllKhataEntries = useCallback(async () => {
    const userId = authUserRef.current?.id ?? authUser?.id;
    hasHydratedKhataRef.current = true;
    khataEntriesRef.current = [];
    setKhataEntries([]);
    if (userId) {
      void saveLocalKhataEntries(userId, []);
      await fetch("/api/khata?all=1", { method: "DELETE" }).catch(() => {});
    }
  }, [authUser]);

  const clearClientUserStateAndStorage = useCallback(
    (userIdToClear?: string | null) => {
      authConfirmedRef.current = null;
      locationInitializedForUserRef.current = null;
      profileFetchedAtRef.current = null;
      scansFetchedAtRef.current = null;
      chatFetchedAtRef.current = null;
      mandiFetchedAtRef.current = null;
      authUserRef.current = null;
      sessionMetaRef.current = null;
      profileRef.current = DEFAULT_PROFILE;
      tabHistoryRef.current = [];
      activeTabRef.current = "dashboard";

      setAuthUser(null);
      setSessionMeta(null);
      setAuthLoading(false);
      setFarmProfile(DEFAULT_PROFILE);
      hasHydratedScansRef.current = false;
      savedScansRef.current = [];
      setSavedScans([]);
      hasHydratedKhataRef.current = false;
      khataFetchedAtRef.current = null;
      khataEntriesRef.current = [];
      setKhataEntries([]);
      hasHydratedChatSessionsRef.current = false;
      chatSessionsRef.current = [];
      setChatMessages([]);
      setChatSessions([]);
      setActiveChatSessionId(createSafeUUID());
      setChatDraftState("");
      setChatHiddenBeforeIso(null);
      setChatTranslations({ en: {}, hi: {}, bn: {} });
      setWeather(null);
      setMandiData(null);
      setLatestCropPlan(null);
      setInspectedScan(null);
      setActiveTabState("dashboard");
      setHasAppTabHistory(false);

      // Clear user/session keys while preserving theme & UI language
      clearSessionActivityFromBrowser();
      void clearUserIndexedDbData(userIdToClear);
      try {
        localStorage.removeItem(LOGOUT_BROADCAST_KEY);
        localStorage.removeItem(LOCATION_STORAGE_KEY);
        localStorage.removeItem(ACTIVE_CROP_STORAGE_KEY);
        localStorage.removeItem(GLOBAL_CHAT_SESSIONS_KEY);
        localStorage.removeItem(LOCAL_CHAT_TRANS_KEY);
        localStorage.removeItem(CHAT_LANGUAGE_STORAGE_KEY);
        clearChatLanguageOverride();
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (
            k &&
            (k.startsWith(LOCAL_SCANS_PREFIX) ||
              k.startsWith(LOCAL_SESSIONS_PREFIX) ||
              k.startsWith("agrismart_farm_khata_v1_") ||
              k.startsWith("sb-"))
          ) {
            localStorage.removeItem(k);
          }
        }
        sessionStorage.removeItem("agrismart_chat_draft_v1");
        sessionStorage.removeItem("agrismart_chat_cutoff_v1");
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const forceLocalLogoutAndRedirect = useCallback(
    async (
      reason:
        | "signed_out_remotely"
        | "session_expired"
        | "inactive"
        | "loggedOut"
        | "browser_closed"
        | "unauthenticated" = "signed_out_remotely"
    ) => {
      if (isSigningOutRef.current || isLocalGlobalSignOutRef.current) return;
      isSigningOutRef.current = true;
      setIsSigningOut(true);
      setSignOutModalOpen(false);

      const userIdToClear = authUserRef.current?.id;
      clearClientUserStateAndStorage(userIdToClear);
      try {
        localStorage.setItem(LOCAL_LOGOUT_TS_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }

      try {
        await Promise.race([
          fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scope: "local" }),
            keepalive: true,
            cache: "no-store",
          }),
          new Promise<void>((resolve) => setTimeout(resolve, 2000)),
        ]);
      } catch {
        // Ignore network errors while completing local signout
      }

      try {
        if (isSupabaseConfigured()) {
          const supabase = createClient();
          await Promise.race([
            supabase.auth.signOut({ scope: "local" }),
            new Promise<void>((resolve) => setTimeout(resolve, 1500)),
          ]);
        }
      } catch {
        // Ignore client signOut errors
      } finally {
        const target =
          reason === "browser_closed" || reason === "unauthenticated"
            ? "/login"
            : reason === "loggedOut"
              ? "/login?status=signed_out"
              : `/login?reason=${encodeURIComponent(reason)}`;
        if (typeof window !== "undefined") {
          window.location.replace(target);
        } else {
          router.replace(target);
        }
      }
    },
    [clearClientUserStateAndStorage, router]
  );

  useEffect(() => {
    forceLocalLogoutRef.current = forceLocalLogoutAndRedirect;
  }, [forceLocalLogoutAndRedirect]);

  const signOut = useCallback(
    async (
      reasonOrScope?: "inactive" | "session_expired" | "local" | "global"
    ) => {
      if (isSigningOutRef.current) return;
      if (!authUserRef.current && isPublicAuthPath(pathnameRef.current)) {
        return;
      }
      isSigningOutRef.current = true;
      setIsSigningOut(true);
      setSignOutModalOpen(false);

      const scope: "local" | "global" =
        reasonOrScope === "global" ? "global" : "local";
      const isExpired =
        reasonOrScope === "inactive" || reasonOrScope === "session_expired";
      const userIdToClear = authUserRef.current?.id;
      const currentSessionVersion = sessionMetaRef.current?.sessionVersion ?? 1;
      const originDeviceId =
        sessionMetaRef.current?.deviceId ||
        (() => {
          try {
            return sessionStorage.getItem(ACTIVE_TAB_SESSION_KEY) || "";
          } catch {
            return "";
          }
        })();

      // Instant cross-device broadcast ONLY when user explicitly triggers "Sign Out All Devices"
      if (scope === "global") {
        isLocalGlobalSignOutRef.current = true;
      }
      if (scope === "global" && userIdToClear && isSupabaseConfigured()) {
        const broadcastPayload = {
          nextVersion: currentSessionVersion + 1,
          originDeviceId,
          issuedAt: Date.now(),
          reason: "signed_out_remotely",
        };
        try {
          const activeChannel = sessionChannelRef.current;
          if (activeChannel) {
            await Promise.race([
              activeChannel.send({
                type: "broadcast",
                event: "force_logout",
                payload: broadcastPayload,
              }),
              new Promise<void>((resolve) => setTimeout(resolve, 700)),
            ]);
          } else {
            const supabase = createClient();
            const ch = supabase.channel(`user-session:${userIdToClear}`);
            await Promise.race([
              new Promise<void>((resolve) => {
                ch.subscribe((status) => {
                  if (status === "SUBSCRIBED") {
                    void ch
                      .send({
                        type: "broadcast",
                        event: "force_logout",
                        payload: broadcastPayload,
                      })
                      .finally(resolve);
                  }
                });
              }),
              new Promise<void>((resolve) => setTimeout(resolve, 900)),
            ]);
            void supabase.removeChannel(ch);
          }
        } catch {
          // Proceed with server-side session_version increment even if Realtime is offline
        }
      }

      clearClientUserStateAndStorage(userIdToClear);
      try {
        localStorage.setItem(LOCAL_LOGOUT_TS_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }

      try {
        await Promise.race([
          fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scope }),
            cache: "no-store",
            keepalive: true,
          }),
          new Promise<void>((resolve) => setTimeout(resolve, 3500)),
        ]);
      } catch {
        // Ignore network errors while completing local signout
      }

      try {
        if (isSupabaseConfigured()) {
          const supabase = createClient();
          await Promise.race([
            supabase.auth.signOut({ scope }),
            new Promise<void>((resolve) => setTimeout(resolve, 2000)),
          ]);
        }
      } catch {
        // Ignore client signOut errors after server cookie clear
      } finally {
        const target =
          scope === "global"
            ? "/login?status=signed_out_all"
            : isExpired
              ? "/login?reason=session_expired"
              : "/login?status=signed_out";
        if (typeof window !== "undefined") {
          window.location.replace(target);
        } else {
          router.replace(target);
        }
      }
    },
    [clearClientUserStateAndStorage, router]
  );

  useEffect(() => {
    forceLocalLogoutRef.current = forceLocalLogoutAndRedirect;
  }, [forceLocalLogoutAndRedirect]);

  // Hydrate & enforce session activity metadata + Realtime force-logout + deterministic session_version check
  useEffect(() => {
    if (!authUserId || isPublicAuthPath(pathnameRef.current)) return;

    void Promise.resolve().then(() => {
      const now = Date.now();
      const existing = readSessionActivityFromBrowser();
      // Only enforce idle expiry from stored metadata if it wasn't just created (< 10s grace)
      if (existing && now - existing.loginAt > 10_000 && isSessionExpired(existing, now)) {
        void forceLocalLogoutAndRedirect("session_expired");
        return;
      }
      const hydrated: SessionActivityMeta = existing
        ? {
            ...existing,
            lastActivityAt: Math.max(existing.lastActivityAt, now - 5_000),
          }
        : {
            loginAt: now,
            lastActivityAt: now,
            rememberMe: true,
            deviceLabel: detectDeviceSummary(),
          };
      sessionMetaRef.current = hydrated;
      lastPersistedActivityRef.current = hydrated.lastActivityAt;
      lastActivityAtRef.current = hydrated.lastActivityAt;
      setSessionMeta(hydrated);
      writeSessionActivityToBrowser(hydrated);
      if (!readLoginAtTimestamp()) {
        writeLoginAtTimestamp(hydrated.loginAt);
      }
    });

    const validateRemoteSession = async () => {
      const loginAtMs = sessionMetaRef.current?.loginAt ?? 0;
      if (
        isSigningOutRef.current ||
        sessionCheckInFlightRef.current ||
        isPublicAuthPath(pathnameRef.current) ||
        (loginAtMs > 0 && Date.now() - loginAtMs < 3000)
      ) {
        return;
      }
      sessionCheckInFlightRef.current = true;
      try {
        const res = await fetch("/api/auth/session-check", {
          cache: "no-store",
          credentials: "include",
        });
        const json = (await res.json().catch(() => ({}))) as {
          valid?: boolean;
          sessionVersion?: number;
          reason?:
            | "signed_out_remotely"
            | "session_expired"
            | "browser_closed"
            | "unauthenticated";
        };
        if (res.status === 401 || json.valid === false) {
          if (isLocalGlobalSignOutRef.current) return;
          void forceLocalLogoutAndRedirect(
            mapServerReasonToLogoutReason(json.reason)
          );
        } else if (
          res.ok &&
          typeof json.sessionVersion === "number" &&
          sessionMetaRef.current &&
          sessionMetaRef.current.sessionVersion !== json.sessionVersion
        ) {
          const updated = {
            ...sessionMetaRef.current,
            sessionVersion: json.sessionVersion,
          };
          sessionMetaRef.current = updated;
          setSessionMeta(updated);
          writeSessionActivityToBrowser(updated);
        }
      } catch {
        // Ignore transient offline errors; visibility/online/interval checks retry automatically
      } finally {
        sessionCheckInFlightRef.current = false;
      }
    };

    // Wait 3s post-login grace window before initial remote check so newly minted cookies settle
    const initialCheckTimer = window.setTimeout(() => {
      void validateRemoteSession();
    }, 3000);

    let channel: RealtimeChannel | null = null;
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      channel = supabase
        .channel(`user-session:${authUserId}`)
        .on("broadcast", { event: "force_logout" }, (msg) => {
          if (
            isSigningOutRef.current ||
            isLocalGlobalSignOutRef.current ||
            isPublicAuthPath(pathnameRef.current)
          ) {
            return;
          }
          const payload = (msg?.payload ?? {}) as {
            nextVersion?: number;
            originDeviceId?: string;
            reason?: string;
          };
          const myDeviceId =
            sessionMetaRef.current?.deviceId ||
            (() => {
              try {
                return sessionStorage.getItem(ACTIVE_TAB_SESSION_KEY) || "";
              } catch {
                return "";
              }
            })();
          const myVersion = sessionMetaRef.current?.sessionVersion ?? 1;

          if (payload.originDeviceId && myDeviceId && payload.originDeviceId === myDeviceId) {
            return;
          }
          if (
            typeof payload.nextVersion === "number" &&
            payload.nextVersion <= myVersion
          ) {
            return;
          }

          void forceLocalLogoutAndRedirect("signed_out_remotely");
        })
        .subscribe();
      sessionChannelRef.current = channel;
    }

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === LOCAL_LOGOUT_TS_KEY &&
        e.newValue &&
        !isSigningOutRef.current &&
        !isLocalGlobalSignOutRef.current
      ) {
        const logoutTs = Number(e.newValue);
        const tabLoginAt = sessionMetaRef.current?.loginAt ?? 0;
        if (
          Number.isFinite(logoutTs) &&
          logoutTs > tabLoginAt &&
          !isPublicAuthPath(pathnameRef.current)
        ) {
          window.location.replace("/login?status=signed_out");
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void validateRemoteSession();
      }
    };
    const handleFocus = () => {
      void validateRemoteSession();
    };
    const handleOnline = () => {
      void validateRemoteSession();
    };
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted || document.visibilityState === "visible") {
        void validateRemoteSession();
      }
    };

    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleOnline);
    window.addEventListener("pageshow", handlePageShow);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void validateRemoteSession();
      }
    }, 60_000);

    return () => {
      window.clearTimeout(initialCheckTimer);
      window.clearInterval(intervalId);
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("pageshow", handlePageShow);
      if (channel && isSupabaseConfigured()) {
        const supabase = createClient();
        void supabase.removeChannel(channel);
        if (sessionChannelRef.current === channel) {
          sessionChannelRef.current = null;
        }
      }
    };
  }, [authUserId, forceLocalLogoutAndRedirect]);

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

  const refreshKhata = useCallback(
    async (force = true) => {
      await loadKhataEntries(force);
    },
    [loadKhataEntries]
  );

  const t = useMemo(() => createTranslator(language), [language]);

  const displayName =
    farmProfile.fullName.trim() ||
    authUser?.fullName?.trim() ||
    t.common.farmerFallback;

  const avatarUrl = farmProfile.avatarUrl ?? authUser?.avatarUrl ?? null;

  const toastErrorMessage = toast?.type === "error" ? toast.message : null;

  const fetchMandiPricesPublic = useCallback(
    (
      filters?: MandiFilters,
      force?: boolean,
      manual?: boolean
    ) => fetchMandiPrices(filters, force, undefined, manual),
    [fetchMandiPrices]
  );

  const isBootReady = themeSynced && (!authLoading || bootCapReached);

  useEffect(() => {
    if (!isBootReady || bootPhase !== "active") return;
    const raf = window.requestAnimationFrame(() => {
      setBootPhase("exiting");
    });
    const timer = window.setTimeout(() => {
      setBootPhase("hidden");
    }, 280);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [bootPhase, isBootReady]);

  const contextValue = useMemo<AppContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      goBackTab,
      hasAppTabHistory,
      authLoading,
      isBootReady,
      theme,
      setTheme,
      toggleTheme,
      language,
      setLanguage,
      t,
      authUser,
      displayName,
      setInitialAuthUser,
      sessionMeta,
      lastActivityAtRef,
      recordUserActivity,
      isSigningOut,
      signOutModalOpen,
      openSignOutModal,
      closeSignOutModal,
      toast,
      toastError: toastErrorMessage,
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
      avatarUrl,
      profileLoading,
      profileError,
      refreshProfile,
      updateFarmProfile,
      uploadAvatar,
      removeAvatar,
      activeCrop,
      updateActiveCrop,
      advanceCropStage,
      savedScans,
      scansLoading,
      scansError,
      refreshScans,
      recordCompletedScan,
      saveScan,
      renameScan,
      togglePinScan,
      deleteScan,
      clearAllScans,
      storageSyncStatus,
      storageSyncError,
      khataEntries,
      khataLoading,
      khataError,
      refreshKhata,
      addKhataEntry,
      updateKhataEntry,
      deleteKhataEntry,
      clearAllKhataEntries,
      mandiData,
      mandiLoading,
      mandiError,
      mandiFilters,
      mandiManualOverride,
      priceUnit,
      setPriceUnit,
      fetchMandiPrices: fetchMandiPricesPublic,
      marketPrefill,
      setMarketPrefill,
      suggestionsJumpQuery,
      setSuggestionsJumpQuery,
      startNewScanSignal,
      triggerNewScan,
      isOnline,
      latestCropPlan,
      setLatestCropPlan,
      chatLanguage,
      setChatLanguage,
      syncChatLanguageToLoginLanguage,
      chatMessages,
      chatSessions,
      activeChatSessionId,
      loadChatSession,
      renameChatSession,
      togglePinChatSession,
      deleteChatSession,
      restoreDeletedChatSession,
      clearAllChatSessions,
      chatDraft,
      setChatDraft,
      chatTranslations,
      setChatTranslations,
      chatHiddenBeforeIso,
      startNewChat,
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
    }),
    [
      activeTab,
      setActiveTab,
      goBackTab,
      hasAppTabHistory,
      authLoading,
      isBootReady,
      theme,
      setTheme,
      toggleTheme,
      language,
      setLanguage,
      t,
      authUser,
      displayName,
      setInitialAuthUser,
      sessionMeta,
      recordUserActivity,
      isSigningOut,
      signOutModalOpen,
      openSignOutModal,
      closeSignOutModal,
      toast,
      toastErrorMessage,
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
      avatarUrl,
      profileLoading,
      profileError,
      refreshProfile,
      updateFarmProfile,
      uploadAvatar,
      removeAvatar,
      activeCrop,
      updateActiveCrop,
      advanceCropStage,
      savedScans,
      scansLoading,
      scansError,
      refreshScans,
      recordCompletedScan,
      saveScan,
      renameScan,
      togglePinScan,
      deleteScan,
      clearAllScans,
      storageSyncStatus,
      storageSyncError,
      khataEntries,
      khataLoading,
      khataError,
      refreshKhata,
      addKhataEntry,
      updateKhataEntry,
      deleteKhataEntry,
      clearAllKhataEntries,
      mandiData,
      mandiLoading,
      mandiError,
      mandiFilters,
      mandiManualOverride,
      priceUnit,
      setPriceUnit,
      fetchMandiPricesPublic,
      marketPrefill,
      setMarketPrefill,
      suggestionsJumpQuery,
      setSuggestionsJumpQuery,
      startNewScanSignal,
      triggerNewScan,
      isOnline,
      latestCropPlan,
      setLatestCropPlan,
      chatLanguage,
      setChatLanguage,
      syncChatLanguageToLoginLanguage,
      chatMessages,
      chatSessions,
      activeChatSessionId,
      loadChatSession,
      renameChatSession,
      togglePinChatSession,
      deleteChatSession,
      restoreDeletedChatSession,
      clearAllChatSessions,
      chatDraft,
      setChatDraft,
      chatTranslations,
      setChatTranslations,
      chatHiddenBeforeIso,
      startNewChat,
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
    ]
  );

  return (
    <AppContext.Provider value={contextValue}>
      {children}
      {!isAuthRoute && bootPhase !== "hidden" && (
        <AgriRippleLoader
          variant="fullscreen"
          exiting={bootPhase === "exiting"}
        />
      )}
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

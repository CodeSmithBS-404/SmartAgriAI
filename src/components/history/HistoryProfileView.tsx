"use client";

import React, { useDeferredValue, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpenText,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Cloud,
  Database,
  Eye,
  HardDrive,
  History,
  IndianRupee,
  Leaf,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  MonitorSmartphone,
  Moon,
  Pencil,
  Phone,
  Pin,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
  Trash2,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { BackButton } from "@/components/common/BackButton";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { SmartAutocompleteInput } from "@/components/SmartAutocompleteInput";
import { UserAvatar } from "@/components/UserAvatar";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import { getCropSuggestions } from "@/lib/searchCatalog";
import { formatSessionDuration } from "@/lib/session-activity";
import type {
  ChatSession,
  DiagnosisReport,
  FarmKhataEntry,
  FarmProfile,
  Language,
  SoilType,
} from "@/lib/types";

const SOIL_TYPES: SoilType[] = [
  "Alluvial Loam",
  "Clay Loam",
  "Sandy Loam",
  "Black Cotton",
  "Red Laterite",
];

type ActivityTab = "all" | "chats" | "scans" | "khata";

interface UnifiedActivityItem {
  id: string;
  kind: "chat" | "scan" | "khata";
  sortMs: number;
  chat?: ChatSession;
  scan?: DiagnosisReport;
  khata?: FarmKhataEntry;
}

const HUB_TEXT: Record<
  Language,
  {
    editProfileBtn: string;
    cancelEditBtn: string;
    uploadPhotoBtn: string;
    changePhotoBtn: string;
    removePhotoBtn: string;
    memberSince: string;
    activeFarmer: string;
    phoneLabel: string;
    phonePlaceholder: string;
    farmSizeAcres: string;
    bighaHint: (bigha: string) => string;
    kpiChats: string;
    kpiScans: string;
    kpiKhata: string;
    kpiNetBalance: string;
    tabAll: string;
    tabChats: string;
    tabScans: string;
    tabKhata: string;
    searchActivityPlaceholder: string;
    appearanceLabel: string;
    appLanguageLabel: string;
    lightLabel: string;
    darkLabel: string;
    rememberedSession: string;
    browserSession: string;
    sessionTypeLabel: string;
    signOutDeviceBtn: string;
    confirmSignOutTitle: string;
    confirmSignOutLocalDesc: string;
    confirmSignOutGlobalDesc: string;
    confirmProceedBtn: string;
    cancelBtn: string;
    startChatCta: string;
    scanLeafCta: string;
    logEntryCta: string;
    noMatchesMsg: string;
    noActivityMsg: string;
    openInKhataBtn: string;
    badgeChat: string;
    badgeScan: string;
    badgeKhata: string;
    photoMaxHint: string;
  }
> = {
  en: {
    editProfileBtn: "Edit Profile",
    cancelEditBtn: "Close",
    uploadPhotoBtn: "Upload Photo",
    changePhotoBtn: "Change Photo",
    removePhotoBtn: "Remove Photo",
    memberSince: "Member since",
    activeFarmer: "Verified Farmer",
    phoneLabel: "Phone Number (Optional)",
    phonePlaceholder: "+91 98XXXXXXXX",
    farmSizeAcres: "Farm Size (Acres)",
    bighaHint: (bigha) => `≈ ${bigha} Bigha`,
    kpiChats: "AI Copilot Chats",
    kpiScans: "Leaf Scans Saved",
    kpiKhata: "Farm Khata Entries",
    kpiNetBalance: "Net Khata Balance",
    tabAll: "All Activity",
    tabChats: "AI Chats",
    tabScans: "Leaf Scans",
    tabKhata: "Farm Khata",
    searchActivityPlaceholder: "Search chats, diseases, or crops...",
    appearanceLabel: "Appearance",
    appLanguageLabel: "App Language",
    lightLabel: "Light",
    darkLabel: "Dark",
    rememberedSession: "Remembered (7 days)",
    browserSession: "Browser Session",
    sessionTypeLabel: "Session Type",
    signOutDeviceBtn: "Sign Out (This Device)",
    confirmSignOutTitle: "Confirm Sign Out",
    confirmSignOutLocalDesc:
      "Sign out on this browser? Your saved cloud data will remain safe.",
    confirmSignOutGlobalDesc:
      "Sign out across all active browsers and phones immediately?",
    confirmProceedBtn: "Confirm Sign Out",
    cancelBtn: "Cancel",
    startChatCta: "Start a Chat",
    scanLeafCta: "Scan a Leaf",
    logEntryCta: "Log Entry",
    noMatchesMsg: "No activity records match your search.",
    noActivityMsg: "No saved activity yet. Start using any SmartAgri tool!",
    openInKhataBtn: "Open in Khata",
    badgeChat: "Copilot",
    badgeScan: "Leaf Scan",
    badgeKhata: "Khata",
    photoMaxHint: "JPEG, PNG or WebP up to 3 MB",
  },
  hi: {
    editProfileBtn: "प्रोफ़ाइल संपादित करें",
    cancelEditBtn: "बंद करें",
    uploadPhotoBtn: "फोटो अपलोड करें",
    changePhotoBtn: "फोटो बदलें",
    removePhotoBtn: "फोटो हटाएं",
    memberSince: "सदस्यता तिथि",
    activeFarmer: "पंजीकृत किसान",
    phoneLabel: "फ़ोन नंबर (वैकल्पिक)",
    phonePlaceholder: "+91 98XXXXXXXX",
    farmSizeAcres: "खेत का आकार (एकड़)",
    bighaHint: (bigha) => `≈ ${bigha} बीघा`,
    kpiChats: "AI कोपायलट चैट",
    kpiScans: "सहेजे गए स्कैन",
    kpiKhata: "फार्म खाता प्रविष्टियाँ",
    kpiNetBalance: "शुद्ध खाता शेष",
    tabAll: "सभी गतिविधि",
    tabChats: "AI चैट",
    tabScans: "पत्ती स्कैन",
    tabKhata: "फार्म खाता",
    searchActivityPlaceholder: "चैट, रोग या फसल खोजें...",
    appearanceLabel: "थीम (दिखावट)",
    appLanguageLabel: "ऐप भाषा",
    lightLabel: "लाइट",
    darkLabel: "डार्क",
    rememberedSession: "रिमेंबर्ड (7 दिन)",
    browserSession: "ब्राउज़र सत्र",
    sessionTypeLabel: "सत्र प्रकार",
    signOutDeviceBtn: "साइन आउट (यह डिवाइस)",
    confirmSignOutTitle: "साइन आउट की पुष्टि करें",
    confirmSignOutLocalDesc:
      "इस ब्राउज़र से साइन आउट करें? आपका क्लाउड डेटा सुरक्षित रहेगा।",
    confirmSignOutGlobalDesc:
      "क्या आप सभी सक्रिय डिवाइस और ब्राउज़र से तुरंत साइन आउट करना चाहते हैं?",
    confirmProceedBtn: "साइन आउट करें",
    cancelBtn: "रद्द करें",
    startChatCta: "चैट शुरू करें",
    scanLeafCta: "पत्ती स्कैन करें",
    logEntryCta: "प्रविष्टि जोड़ें",
    noMatchesMsg: "आपकी खोज से कोई गतिविधि मेल नहीं खाती।",
    noActivityMsg: "अभी कोई सहेजी गई गतिविधि नहीं है।",
    openInKhataBtn: "खाता खोलें",
    badgeChat: "कोपायलट",
    badgeScan: "पत्ती स्कैन",
    badgeKhata: "खाता",
    photoMaxHint: "JPEG, PNG या WebP (अधिकतम 3 MB)",
  },
  bn: {
    editProfileBtn: "প্রোফাইল সম্পাদনা",
    cancelEditBtn: "বন্ধ করুন",
    uploadPhotoBtn: "ছবি আপলোড",
    changePhotoBtn: "ছবি পরিবর্তন",
    removePhotoBtn: "ছবি সরান",
    memberSince: "সদস্য হয়েছেন",
    activeFarmer: "নিবন্ধিত কৃষক",
    phoneLabel: "ফোন নম্বর (ঐচ্ছিক)",
    phonePlaceholder: "+91 98XXXXXXXX",
    farmSizeAcres: "জমির পরিমাণ (একর)",
    bighaHint: (bigha) => `≈ ${bigha} বিঘা`,
    kpiChats: "AI কোপাইলট চ্যাট",
    kpiScans: "সংরক্ষিত স্ক্যান",
    kpiKhata: "ফার্ম খাতা এন্ট্রি",
    kpiNetBalance: "নিট খাতা ব্যালেন্স",
    tabAll: "সব কার্যকলাপ",
    tabChats: "AI চ্যাট",
    tabScans: "পাতার স্ক্যান",
    tabKhata: "ফার্ম খাতা",
    searchActivityPlaceholder: "চ্যাট, রোগ বা ফসল খুঁজুন...",
    appearanceLabel: "থিম",
    appLanguageLabel: "অ্যাপের ভাষা",
    lightLabel: "লাইট",
    darkLabel: "ডার্ক",
    rememberedSession: "রিমেম্বার্ড (৭ দিন)",
    browserSession: "ব্রাউজার সেশন",
    sessionTypeLabel: "সেশনের ধরন",
    signOutDeviceBtn: "সাইন আউট (এই ডিভাইস)",
    confirmSignOutTitle: "সাইন আউট নিশ্চিত করুন",
    confirmSignOutLocalDesc:
      "এই ব্রাউজার থেকে সাইন আউট করবেন? আপনার ক্লাউড ডেটা সুরক্ষিত থাকবে।",
    confirmSignOutGlobalDesc:
      "সব সক্রিয় ডিভাইস ও ব্রাউজার থেকে একসাথে সাইন আউট করতে চান?",
    confirmProceedBtn: "সাইন আউট করুন",
    cancelBtn: "বাতিল",
    startChatCta: "চ্যাট শুরু করুন",
    scanLeafCta: "পাতা স্ক্যান করুন",
    logEntryCta: "হিসাব লিখুন",
    noMatchesMsg: "আপনার খোঁজের সাথে কোনো তথ্য মেলেনি।",
    noActivityMsg: "এখনো কোনো সংরক্ষিত কার্যকলাপ নেই।",
    openInKhataBtn: "খাতা খুলুন",
    badgeChat: "কোপাইলট",
    badgeScan: "স্ক্যান",
    badgeKhata: "খাতা",
    photoMaxHint: "JPEG, PNG বা WebP (সর্বোচ্চ ৩ MB)",
  },
};

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function ProfileEditorForm({
  initialProfile,
  onSave,
  onCancel,
}: {
  initialProfile: FarmProfile;
  onSave: (profile: FarmProfile) => Promise<boolean>;
  onCancel: () => void;
}) {
  const { t, language, selectLocation, showToast } = useApp();
  const hub = HUB_TEXT[language];
  const [draft, setDraft] = useState<FarmProfile>(initialProfile);
  const [pendingLoc, setPendingLoc] = useState<{
    name: string;
    state: string;
    country: string;
    lat: number;
    lon: number;
    label: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const bighaEstimate = ((Number(draft.acreage) || 0) * 3.025).toFixed(1);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onSave(draft);
    setSaving(false);
    if (ok) {
      if (pendingLoc) {
        void selectLocation(pendingLoc);
        setPendingLoc(null);
      }
      onCancel();
    }
  };

  return (
    <form
      onSubmit={handleSaveProfile}
      className="mt-5 space-y-4 rounded-2xl border border-emerald-950/10 bg-white/85 p-4 shadow-xs dark:border-white/[0.12] dark:bg-[#111C26]/90 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-white/[0.08]">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#064E3B] dark:text-emerald-300 sm:text-base">
          <UserCheck className="h-4 w-4 text-[#10B981]" />
          {t.history.farmProfileTitle}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
          {hub.cancelEditBtn}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="fp-fullname"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {t.history.fullNameLabel}
          </label>
          <input
            id="fp-fullname"
            type="text"
            required
            placeholder={t.history.fullNamePlaceholder}
            value={draft.fullName}
            onChange={(e) =>
              setDraft((p) => ({ ...p, fullName: e.target.value }))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:focus:border-[#10B981] sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="fp-phone"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {hub.phoneLabel}
          </label>
          <div className="relative mt-1">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id="fp-phone"
              type="tel"
              placeholder={hub.phonePlaceholder}
              value={draft.phone ?? ""}
              onChange={(e) =>
                setDraft((p) => ({ ...p, phone: e.target.value }))
              }
              className="min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] py-2 pl-9 pr-3 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:focus:border-[#10B981] sm:text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="fp-farm"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {t.history.farmName}
          </label>
          <input
            id="fp-farm"
            type="text"
            required
            value={draft.farmName}
            onChange={(e) =>
              setDraft((p) => ({ ...p, farmName: e.target.value }))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:focus:border-[#10B981] sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="fp-crop"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {t.history.primaryCrop}
          </label>
          <SmartAutocompleteInput
            id="fp-crop"
            value={draft.primaryCrop}
            onChange={(val) => setDraft((p) => ({ ...p, primaryCrop: val }))}
            onSelectSuggestion={(item) =>
              setDraft((p) => ({ ...p, primaryCrop: item.value }))
            }
            getSuggestions={(q) => getCropSuggestions(q, 8)}
            placeholder={t.history.primaryCrop}
            ariaLabel={t.history.primaryCrop}
            className="mt-1"
            inputClassName="min-h-[42px] rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:focus:border-[#10B981] sm:text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="fp-acreage"
              className="text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              {hub.farmSizeAcres}
            </label>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {hub.bighaHint(bighaEstimate)}
            </span>
          </div>
          <input
            id="fp-acreage"
            type="number"
            step={0.5}
            min={0.5}
            value={draft.acreage}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                acreage: Number(e.target.value) || 1,
              }))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:focus:border-[#10B981] sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="fp-soil"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {t.advisor.soilType}
          </label>
          <select
            id="fp-soil"
            value={draft.soilType}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                soilType: e.target.value as SoilType,
              }))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-base font-semibold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#182633] dark:text-slate-100 dark:focus:border-[#10B981] sm:text-sm"
          >
            {SOIL_TYPES.map((st) => {
              const soilLabel =
                st === "Alluvial Loam"
                  ? t.advisor.soilAlluvial
                  : st === "Clay Loam"
                    ? t.advisor.soilClay
                    : st === "Sandy Loam"
                      ? t.advisor.soilSandy
                      : st === "Black Cotton"
                        ? t.advisor.soilBlack
                        : t.advisor.soilRed;
              return (
                <option
                  key={st}
                  value={st}
                  className="bg-white text-slate-900 dark:bg-[#182633] dark:text-slate-100"
                >
                  {soilLabel}
                </option>
              );
            })}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="fp-location"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {t.history.defaultCityLabel}
          </label>
          <div className="mt-1">
            <LocationAutocomplete
              inputId="fp-location"
              compact
              valueLabel={draft.farmLocation}
              onSelectLocation={(loc) => {
                setPendingLoc(loc);
                setDraft((p) => ({
                  ...p,
                  farmLocation: loc.label,
                  farmLat: loc.lat,
                  farmLon: loc.lon,
                }));
              }}
              onNotice={(msg) => showToast(msg, "info")}
              placeholder={t.history.locationPlaceholder}
              gpsButtonTitle={t.location.detectMyLocation}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="fp-lang"
            className="text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            {t.history.preferredLangLabel}
          </label>
          <select
            id="fp-lang"
            value={draft.preferredLanguage}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                preferredLanguage: e.target.value as Language,
              }))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-base font-semibold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#182633] dark:text-slate-100 dark:focus:border-[#10B981] sm:text-sm"
          >
            <option
              value="en"
              className="bg-white text-slate-900 dark:bg-[#182633] dark:text-slate-100"
            >
              {t.history.langEn}
            </option>
            <option
              value="hi"
              className="bg-white text-slate-900 dark:bg-[#182633] dark:text-slate-100"
            >
              {t.history.langHi}
            </option>
            <option
              value="bn"
              className="bg-white text-slate-900 dark:bg-[#182633] dark:text-slate-100"
            >
              {t.history.langBn}
            </option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[40px] min-w-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-[#182633] dark:text-slate-200 dark:hover:bg-white/10"
        >
          <span className="min-w-0 truncate">{hub.cancelBtn}</span>
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[40px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-[#064E3B] px-3 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#043b2d] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <Save className="h-4 w-4 shrink-0" />
          )}
          <span className="min-w-0 truncate">{t.history.saveProfile}</span>
        </button>
      </div>
    </form>
  );
}

export function HistoryProfileView() {
  const {
    t,
    language,
    setLanguage,
    theme,
    setTheme,
    location,
    activeCrop,
    farmProfile,
    avatarUrl,
    profileLoading,
    profileError,
    refreshProfile,
    updateFarmProfile,
    uploadAvatar,
    removeAvatar,
    savedScans,
    scansLoading,
    scansError,
    refreshScans,
    deleteScan,
    setInspectedScan,
    chatSessions,
    chatLoading,
    refreshChatHistory,
    loadChatSession,
    deleteChatSession,
    khataEntries,
    khataLoading,
    refreshKhata,
    storageSyncStatus,
    storageSyncError,
    setActiveTab,
    displayName,
    authUser,
    sessionMeta,
    isSigningOut,
    signOut,
    showError,
  } = useApp();

  const hub = HUB_TEXT[language];
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activityTab, setActivityTab] = useState<ActivityTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [confirmSignOutScope, setConfirmSignOutScope] = useState<
    "local" | "global" | null
  >(null);

  const stageMetrics = useMemo(
    () =>
      computeCropStageMetrics(
        activeCrop.cropId,
        activeCrop.stageKey,
        activeCrop.sowingDate
      ),
    [activeCrop.cropId, activeCrop.sowingDate, activeCrop.stageKey]
  );

  const netKhataBalance = useMemo(() => {
    let sales = 0;
    let expenses = 0;
    for (const entry of khataEntries) {
      if (entry.type === "sale") sales += entry.amount;
      else expenses += entry.amount;
    }
    return Math.round(sales - expenses);
  }, [khataEntries]);

  const dateLocale =
    language === "hi" ? "hi-IN" : language === "bn" ? "bn-IN" : "en-IN";

  const memberSinceText = useMemo(() => {
    const raw = farmProfile.createdAt || authUser?.createdAt;
    if (!raw) return hub.activeFarmer;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return hub.activeFarmer;
    return `${hub.memberSince} ${d.toLocaleDateString(dateLocale, {
      month: "short",
      year: "numeric",
    })}`;
  }, [authUser?.createdAt, dateLocale, farmProfile.createdAt, hub.activeFarmer, hub.memberSince]);

  const locationLabel =
    [location.city, location.state].filter(Boolean).join(", ") ||
    farmProfile.farmLocation ||
    "India";

  const activeCropBadge = `${t.cropStage[`crop_${activeCrop.cropId}`]} • ${
    t.cropStage[`stage_${stageMetrics.effectiveStage}`]
  }`;

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showError("Only JPEG, PNG, or WebP photos are supported.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showError("Profile photo must be under 3 MB.");
      return;
    }
    setAvatarBusy(true);
    await uploadAvatar(file);
    setAvatarBusy(false);
  };

  const handleRemoveAvatar = async () => {
    setAvatarBusy(true);
    await removeAvatar();
    setAvatarBusy(false);
  };

  const isSyncingAny =
    profileLoading ||
    scansLoading ||
    chatLoading ||
    khataLoading ||
    storageSyncStatus === "syncing";

  const unifiedItems = useMemo<UnifiedActivityItem[]>(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    const list: UnifiedActivityItem[] = [];

    if (activityTab === "all" || activityTab === "chats") {
      for (const chat of chatSessions) {
        if (
          q &&
          !chat.title.toLowerCase().includes(q) &&
          !chat.messages.some((m) => m.content.toLowerCase().includes(q))
        ) {
          continue;
        }
        list.push({
          id: `chat-${chat.id}`,
          kind: "chat",
          sortMs: new Date(chat.updatedAt || chat.createdAt).getTime() || 0,
          chat,
        });
      }
    }

    if (activityTab === "all" || activityTab === "scans") {
      for (const scan of savedScans) {
        if (
          q &&
          !scan.diseaseName.toLowerCase().includes(q) &&
          !scan.cropName.toLowerCase().includes(q) &&
          !(scan.title || "").toLowerCase().includes(q)
        ) {
          continue;
        }
        list.push({
          id: `scan-${scan.id}`,
          kind: "scan",
          sortMs: new Date(scan.updatedAt || scan.timestamp).getTime() || 0,
          scan,
        });
      }
    }

    if (activityTab === "all" || activityTab === "khata") {
      for (const entry of khataEntries) {
        if (
          q &&
          !entry.crop.toLowerCase().includes(q) &&
          !(entry.note || "").toLowerCase().includes(q) &&
          !(entry.category || "").toLowerCase().includes(q)
        ) {
          continue;
        }
        list.push({
          id: `khata-${entry.id}`,
          kind: "khata",
          sortMs:
            new Date(
              entry.updatedAt || entry.createdAt || entry.entryDate
            ).getTime() || 0,
          khata: entry,
        });
      }
    }

    list.sort((a, b) => b.sortMs - a.sortMs);
    return list;
  }, [activityTab, chatSessions, khataEntries, savedScans, deferredSearchQuery]);

  const visibleUnifiedItems = useMemo(
    () => (showAllHistory ? unifiedItems : unifiedItems.slice(0, 24)),
    [unifiedItems, showAllHistory]
  );

  const historyLoadingActive =
    (activityTab === "scans" && scansLoading && savedScans.length === 0) ||
    (activityTab === "chats" && chatLoading && chatSessions.length === 0) ||
    (activityTab === "khata" && khataLoading && khataEntries.length === 0) ||
    (activityTab === "all" &&
      scansLoading &&
      chatLoading &&
      savedScans.length === 0 &&
      chatSessions.length === 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <BackButton />

      {/* 1. Modern Farmer Profile Hero Card */}
      <section className="agri-glass-card relative overflow-hidden rounded-3xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-br from-emerald-500/18 via-teal-500/10 to-transparent dark:from-emerald-500/20 dark:via-teal-500/10 dark:to-transparent"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Avatar + Camera Upload / Remove Controls */}
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <UserAvatar
                  name={displayName}
                  email={authUser?.email}
                  avatarUrl={avatarUrl}
                  size="xl"
                  className="ring-4 ring-white/80 dark:ring-[#111C26]"
                />
                {avatarBusy && (
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-[2px]">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </span>
                )}
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => avatarInputRef.current?.click()}
                  title={avatarUrl ? hub.changePhotoBtn : hub.uploadPhotoBtn}
                  aria-label={avatarUrl ? hub.changePhotoBtn : hub.uploadPhotoBtn}
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-[#064E3B] text-white shadow-md transition-transform hover:scale-105 active:scale-95 disabled:opacity-60 dark:border-[#111C26] dark:bg-emerald-500"
                >
                  {avatarBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleAvatarFileChange(e)}
                  className="hidden"
                />
              </div>

              <div className="sm:hidden">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {toTitleCase(displayName)}
                </h1>
                {authUser?.email && (
                  <p className="mt-0.5 break-all text-xs font-medium text-slate-500 dark:text-slate-400">
                    {authUser.email}
                  </p>
                )}
              </div>
            </div>

            <div className="min-w-0 space-y-2">
              <div className="hidden sm:block">
                <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {toTitleCase(displayName)}
                </h1>
                {authUser?.email && (
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {authUser.email}
                    {farmProfile.phone ? ` • ${farmProfile.phone}` : ""}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-950/10 bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#064E3B] dark:border-white/12 dark:bg-[#182633] dark:text-emerald-300">
                  <Calendar className="h-3 w-3 text-[#10B981]" />
                  {memberSinceText}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-950/10 bg-white/85 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:border-white/12 dark:bg-[#182633] dark:text-slate-200">
                  <MapPin className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="max-w-[180px] truncate">{locationLabel}</span>
                </span>

                <span className="inline-flex items-center gap-1 rounded-full border border-teal-500/25 bg-teal-500/12 px-2.5 py-1 text-[11px] font-bold text-teal-800 dark:text-teal-300">
                  <Sprout className="h-3 w-3" />
                  {activeCropBadge}
                </span>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    storageSyncStatus === "synced"
                      ? "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
                      : storageSyncStatus === "syncing"
                        ? "bg-amber-500/15 text-amber-900 dark:text-amber-300"
                        : "bg-slate-200/80 text-slate-700 dark:bg-[#182633] dark:text-slate-200"
                  }`}
                >
                  {storageSyncStatus === "synced" ? (
                    <Cloud className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  ) : storageSyncStatus === "syncing" ? (
                    <Loader2 className="h-3 w-3 animate-spin text-amber-500" />
                  ) : (
                    <HardDrive className="h-3 w-3" />
                  )}
                  {storageSyncStatus === "synced"
                    ? t.history.syncCloudLocal
                    : storageSyncStatus === "syncing"
                      ? t.history.syncSyncing
                      : t.history.syncLocalOnly}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3 py-1 text-[11px] font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 disabled:opacity-50 dark:border-white/15 dark:bg-[#182633] dark:text-emerald-300 dark:hover:bg-white/10"
                >
                  <Camera className="h-3 w-3" />
                  <span>{avatarUrl ? hub.changePhotoBtn : hub.uploadPhotoBtn}</span>
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => void handleRemoveAvatar()}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-[11px] font-bold text-rose-700 transition-colors hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{hub.removePhotoBtn}</span>
                  </button>
                )}
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {hub.photoMaxHint}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            <button
              type="button"
              disabled={isSyncingAny}
              onClick={() => {
                void refreshProfile(true);
                void refreshScans(true);
                void refreshChatHistory(true);
                void refreshKhata(true);
              }}
              aria-label={t.history.refreshSyncBtn}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-950/12 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-emerald-50 disabled:opacity-50 dark:border-white/15 dark:bg-[#182633] dark:text-slate-200 dark:hover:bg-white/10"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncingAny ? "animate-spin" : ""}`}
              />
              <span>{t.history.refreshSyncBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditOpen((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#064E3B] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{editOpen ? hub.cancelEditBtn : hub.editProfileBtn}</span>
            </button>
          </div>
        </div>

        {profileError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#991B1B] dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-200"
          >
            <span className="flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
              {profileError}
            </span>
            <button
              type="button"
              onClick={() => void refreshProfile(true)}
              className="rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white"
            >
              {t.common.retry}
            </button>
          </div>
        )}

        {storageSyncError && (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-2 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <Database className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{storageSyncError}</span>
          </div>
        )}

        {editOpen && (
          <ProfileEditorForm
            key={`${farmProfile.fullName}-${farmProfile.farmLocation}-${farmProfile.preferredLanguage}-${farmProfile.phone || ""}`}
            initialProfile={farmProfile}
            onSave={updateFarmProfile}
            onCancel={() => setEditOpen(false)}
          />
        )}
      </section>

      {/* 2. Farm Activity Snapshot Strip (4 Compact KPI Cards) */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setActivityTab("chats")}
          className="agri-glass-card flex flex-col justify-between gap-2 rounded-2xl p-4 text-left transition-colors hover:border-teal-500/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {hub.kpiChats}
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">
            {chatSessions.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivityTab("scans")}
          className="agri-glass-card flex flex-col justify-between gap-2 rounded-2xl p-4 text-left transition-colors hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {hub.kpiScans}
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <Leaf className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">
            {savedScans.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivityTab("khata")}
          className="agri-glass-card flex flex-col justify-between gap-2 rounded-2xl p-4 text-left transition-colors hover:border-amber-500/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {hub.kpiKhata}
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <BookOpenText className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">
            {khataEntries.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("khata")}
          className="agri-glass-card flex flex-col justify-between gap-2 rounded-2xl p-4 text-left transition-colors hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {hub.kpiNetBalance}
            </span>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                netKhataBalance >= 0
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
              }`}
            >
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`text-xl font-black tracking-tight sm:text-2xl ${
              netKhataBalance >= 0
                ? "text-[#064E3B] dark:text-emerald-300"
                : "text-rose-600 dark:text-rose-300"
            }`}
          >
            {netKhataBalance >= 0 ? "+" : "-"}₹
            {Math.abs(netKhataBalance).toLocaleString("en-IN")}
          </p>
        </button>
      </section>

      {/* Main Split: Activity History Hub (left 8 cols) + Preferences & Security (right 4 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 3. Unified Searchable Activity History Hub */}
        <section className="agri-glass-card min-w-0 rounded-3xl p-4 sm:p-5 lg:col-span-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl bg-slate-100/90 p-1 dark:bg-[#182633]">
              {(
                [
                  {
                    id: "all",
                    label: hub.tabAll,
                    count:
                      chatSessions.length +
                      savedScans.length +
                      khataEntries.length,
                  },
                  {
                    id: "chats",
                    label: hub.tabChats,
                    count: chatSessions.length,
                  },
                  {
                    id: "scans",
                    label: hub.tabScans,
                    count: savedScans.length,
                  },
                  {
                    id: "khata",
                    label: hub.tabKhata,
                    count: khataEntries.length,
                  },
                ] as const
              ).map((tab) => {
                const active = activityTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivityTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-white text-[#064E3B] shadow-xs dark:bg-[#111C26] dark:text-emerald-300"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px]">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={hub.searchActivityPlaceholder}
                aria-label={hub.searchActivityPlaceholder}
                className="min-h-[38px] w-full rounded-xl border border-emerald-950/12 bg-[var(--input-bg)] py-1.5 pl-8 pr-8 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.14] dark:focus:border-[#10B981] sm:text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t.common.clear}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {scansError && (
            <div
              role="alert"
              className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B] dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
            >
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                {scansError}
              </span>
              <button
                type="button"
                onClick={() => void refreshScans(true)}
                className="rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {historyLoadingActive ? (
            <div className="relative mt-4 min-h-[260px] overflow-hidden rounded-2xl">
              <AgriRippleLoader
                variant="contained"
                caption={t.history.syncSyncing}
              />
            </div>
          ) : unifiedItems.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-950/15 bg-white/60 px-5 py-10 text-center dark:border-white/[0.14] dark:bg-[#182633]/60">
              <History className="h-8 w-8 text-emerald-600/75 dark:text-emerald-400/75" />
              <p className="mt-2.5 text-sm font-bold text-slate-800 dark:text-slate-100">
                {searchQuery.trim() ? hub.noMatchesMsg : hub.noActivityMsg}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#064E3B] px-3.5 py-1.5 text-xs font-bold text-white dark:bg-emerald-600"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {hub.startChatCta}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("scanner")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-950/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#064E3B] dark:border-white/15 dark:bg-[#111C26] dark:text-emerald-300"
                >
                  <Leaf className="h-3.5 w-3.5" />
                  {hub.scanLeafCta}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("khata")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-950/15 bg-white px-3.5 py-1.5 text-xs font-bold text-amber-800 dark:border-white/15 dark:bg-[#111C26] dark:text-amber-300"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  {hub.logEntryCta}
                </button>
              </div>
            </div>
          ) : (
            <div className="agri-thin-scrollbar mt-4 max-h-[640px] space-y-2.5 overflow-y-auto pr-1">
              {visibleUnifiedItems.map((item) => {
                if (item.kind === "scan" && item.scan) {
                  const scan = item.scan;
                  const thumbSrc = getOptimizedCloudinaryUrl(
                    scan.thumbnailUrl || scan.imageDataUrl,
                    160,
                    "fill",
                    160
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-2xl border border-emerald-950/10 bg-white/85 p-3 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_78px] hover:border-emerald-500/35 dark:border-white/[0.12] dark:bg-[#182633] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-emerald-950/10 bg-slate-100 dark:border-white/12 dark:bg-[#111C26]">
                          {thumbSrc ? (
                            <img
                              src={thumbSrc}
                              alt={scan.diseaseName}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-emerald-600 dark:text-emerald-400">
                              <Leaf className="h-5 w-5" />
                            </div>
                          )}
                          {scan.pinned && (
                            <span
                              aria-hidden="true"
                              className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900/80 text-amber-300"
                            >
                              <Pin className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                              {hub.badgeScan}
                            </span>
                            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
                              {scan.title || scan.diseaseName}
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                scan.isHealthy
                                  ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                                  : scan.severity === "Critical"
                                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                    : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                              }`}
                            >
                              {Math.round(scan.confidence)}%
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {scan.cropName} •{" "}
                            {new Date(
                              scan.updatedAt || scan.timestamp
                            ).toLocaleString(dateLocale, {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => {
                            setInspectedScan(scan);
                            setActiveTab("scanner");
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-950/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#064E3B] hover:bg-emerald-50 dark:border-emerald-500/35 dark:bg-[#111C26] dark:text-emerald-300 dark:hover:bg-white/10"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t.history.viewDetails}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteScan(scan.id)}
                          aria-label={t.history.delete}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t.history.delete}
                        </button>
                      </div>
                    </div>
                  );
                }

                if (item.kind === "chat" && item.chat) {
                  const session = item.chat;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-2xl border border-emerald-950/10 bg-white/85 p-3 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_78px] hover:border-teal-500/35 dark:border-white/[0.12] dark:bg-[#182633] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/12 text-teal-700 dark:text-teal-300">
                          <MessageSquare className="h-5 w-5" />
                          {session.pinned && (
                            <span
                              aria-hidden="true"
                              className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-amber-300"
                            >
                              <Pin className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-teal-500/12 px-1.5 py-0.5 text-[10px] font-extrabold text-teal-800 dark:text-teal-300">
                              {hub.badgeChat}
                            </span>
                            <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-slate-700 dark:bg-white/10 dark:text-slate-200">
                              {session.language || "en"}
                            </span>
                            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
                              {session.title}
                            </p>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {t.chat.messagesCount.replace(
                              "{count}",
                              String(session.messages.length)
                            )}{" "}
                            •{" "}
                            {new Date(session.updatedAt).toLocaleString(
                              dateLocale,
                              {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => {
                            loadChatSession(session.id);
                            setActiveTab("chat");
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-950/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#064E3B] hover:bg-emerald-50 dark:border-emerald-500/35 dark:bg-[#111C26] dark:text-emerald-300 dark:hover:bg-white/10"
                        >
                          <History className="h-3.5 w-3.5" />
                          {t.history.openChatBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteChatSession(session.id)}
                          aria-label={t.history.delete}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t.history.delete}
                        </button>
                      </div>
                    </div>
                  );
                }

                if (item.kind === "khata" && item.khata) {
                  const entry = item.khata;
                  const isSale = entry.type === "sale";
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-2xl border border-emerald-950/10 bg-white/85 p-3 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_78px] hover:border-amber-500/35 dark:border-white/[0.12] dark:bg-[#182633] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                            isSale
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-rose-500/12 text-rose-600 dark:text-rose-300"
                          }`}
                        >
                          {isSale ? (
                            <ArrowDownRight className="h-5 w-5" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                              {hub.badgeKhata}
                            </span>
                            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
                              {entry.crop}
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isSale
                                  ? "bg-emerald-500/12 text-[#064E3B] dark:text-emerald-300"
                                  : "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                              }`}
                            >
                              {isSale
                                ? t.khata.salesTab
                                : entry.category
                                  ? t.khata[`cat_${entry.category}`]
                                  : t.khata.expensesTab}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {entry.entryDate}
                            {entry.note ? ` • ${entry.note}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        <span
                          className={`text-sm font-black ${
                            isSale
                              ? "text-[#064E3B] dark:text-emerald-300"
                              : "text-rose-600 dark:text-rose-300"
                          }`}
                        >
                          {isSale ? "+" : "-"}₹
                          {Math.round(entry.amount).toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("khata")}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-950/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#064E3B] hover:bg-emerald-50 dark:border-emerald-500/35 dark:bg-[#111C26] dark:text-emerald-300 dark:hover:bg-white/10"
                        >
                          <BookOpenText className="h-3.5 w-3.5" />
                          {hub.openInKhataBtn}
                        </button>
                      </div>
                    </div>
                  );
                }

                return null;
              })}
              {!showAllHistory && unifiedItems.length > visibleUnifiedItems.length && (
                <button
                  type="button"
                  onClick={() => setShowAllHistory(true)}
                  className="mt-2 inline-flex min-h-[38px] w-full items-center justify-center rounded-xl border border-emerald-950/12 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-emerald-300 dark:hover:bg-white/[0.08]"
                >
                  {language === "hi"
                    ? `और ${unifiedItems.length - visibleUnifiedItems.length} आइटम दिखाएं`
                    : language === "bn"
                      ? `আরও ${unifiedItems.length - visibleUnifiedItems.length}টি আইটেম দেখুন`
                      : `Show ${unifiedItems.length - visibleUnifiedItems.length} more items`}
                </button>
              )}
            </div>
          )}
        </section>

        {/* 4. Account, Preferences & Session Security Card */}
        <section className="agri-glass-card flex flex-col justify-between space-y-5 rounded-3xl p-4 sm:p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#064E3B] dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                {t.history.sessionTitle}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {t.history.sessionStatusActive}
              </span>
            </div>

            {/* Quick Appearance Toggle */}
            <div className="rounded-2xl border border-emerald-950/10 bg-white/80 p-3.5 dark:border-white/[0.12] dark:bg-[#182633]">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {hub.appearanceLabel}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#111C26]">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                    theme === "light"
                      ? "bg-white text-[#064E3B] shadow-xs"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                  <span>{hub.lightLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                    theme === "dark"
                      ? "bg-[#182633] text-emerald-300 shadow-xs ring-1 ring-white/15"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{hub.darkLabel}</span>
                </button>
              </div>

              <p className="mt-3.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {hub.appLanguageLabel}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#111C26]">
                {(
                  [
                    { code: "en", label: "English" },
                    { code: "hi", label: "हिन्दी" },
                    { code: "bn", label: "বাংলা" },
                  ] as const
                ).map((opt) => {
                  const active = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLanguage(opt.code)}
                      className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
                        active
                          ? "bg-white text-[#064E3B] shadow-xs dark:bg-[#182633] dark:text-emerald-300"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Session Metadata */}
            <div className="space-y-2 rounded-2xl border border-emerald-950/10 bg-white/80 p-3.5 text-xs dark:border-white/[0.12] dark:bg-[#182633]">
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>{hub.sessionTypeLabel}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-bold text-[#064E3B] dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  {sessionMeta?.rememberMe
                    ? hub.rememberedSession
                    : hub.browserSession}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MonitorSmartphone className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  {t.history.deviceLabel}
                </span>
                <span className="truncate font-bold text-slate-900 dark:text-slate-100">
                  {sessionMeta?.deviceLabel ?? "Web Browser"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {t.history.activeDurationLabel}
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {sessionMeta
                    ? formatSessionDuration(
                        Math.max(
                          0,
                          sessionMeta.lastActivityAt - sessionMeta.loginAt
                        )
                      )
                    : "<1m"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>{t.history.signedInAtLabel}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {sessionMeta
                    ? new Date(sessionMeta.loginAt).toLocaleString(dateLocale, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => setConfirmSignOutScope("local")}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:border-white/15 dark:bg-[#182633] dark:text-slate-100 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span>{hub.signOutDeviceBtn}</span>
            </button>

            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => setConfirmSignOutScope("global")}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
            >
              <MonitorSmartphone className="h-4 w-4" />
              <span>{t.history.signOutAllBtn}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Confirmation Dialog for Sign Out */}
      {typeof document !== "undefined" &&
        confirmSignOutScope &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-signout-confirm-title"
            onClick={() => setConfirmSignOutScope(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-emerald-950/15 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/[0.15] dark:bg-[#111C26] dark:text-slate-50"
            >
              <h3
                id="profile-signout-confirm-title"
                className="text-base font-extrabold text-slate-900 dark:text-slate-50"
              >
                {hub.confirmSignOutTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {confirmSignOutScope === "global"
                  ? hub.confirmSignOutGlobalDesc
                  : hub.confirmSignOutLocalDesc}
              </p>

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSignOutScope(null)}
                  className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-[#182633] dark:text-slate-200"
                >
                  {hub.cancelBtn}
                </button>
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => {
                    const scope = confirmSignOutScope;
                    setConfirmSignOutScope(null);
                    void signOut(scope);
                  }}
                  className="inline-flex min-h-[38px] min-w-0 items-center gap-1.5 overflow-hidden rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700 disabled:opacity-60"
                >
                  {isSigningOut && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />}
                  <span className="min-w-0 truncate">{hub.confirmProceedBtn}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

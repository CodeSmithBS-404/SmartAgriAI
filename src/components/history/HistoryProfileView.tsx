"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cloud,
  Database,
  Eye,
  HardDrive,
  History,
  Leaf,
  Loader2,
  LogOut,
  MessageSquare,
  MonitorSmartphone,
  Pin,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import { formatSessionDuration } from "@/lib/session-activity";
import type { FarmProfile, Language, SoilType } from "@/lib/types";

const SOIL_TYPES: SoilType[] = [
  "Alluvial Loam",
  "Clay Loam",
  "Sandy Loam",
  "Black Cotton",
  "Red Laterite",
];

function ProfileEditorForm({
  initialProfile,
  onSave,
}: {
  initialProfile: FarmProfile;
  onSave: (profile: FarmProfile) => Promise<boolean>;
}) {
  const { t, selectLocation, showToast } = useApp();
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
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onSave(draft);
    setSaving(false);
    if (ok) {
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
      if (pendingLoc) {
        void selectLocation(pendingLoc);
        setPendingLoc(null);
      }
    }
  };

  return (
    <form
      onSubmit={handleSaveProfile}
      className="agri-glass-card space-y-4 p-5"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#1B4332] dark:text-emerald-300">
        <UserCheck className="h-5 w-5 text-[#40916C]" />
        {t.history.farmProfileTitle}
      </h2>

      <div>
        <label
          htmlFor="fp-fullname"
          className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
        >
          {t.history.fullNameLabel}
        </label>
        <input
          id="fp-fullname"
          type="text"
          required
          placeholder={t.history.fullNamePlaceholder}
          value={draft.fullName}
          onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
          className="mt-1 w-full rounded-xl border border-[#D4DFCC] bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#1B4332] focus:outline-none dark:border-slate-700 dark:focus:border-[#10B981] sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="fp-farm"
          className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
        >
          {t.history.farmName}
        </label>
        <input
          id="fp-farm"
          type="text"
          required
          value={draft.farmName}
          onChange={(e) => setDraft((p) => ({ ...p, farmName: e.target.value }))}
          className="mt-1 w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] px-3 py-2 text-sm font-semibold text-[#16241B] focus:border-[#1B4332] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#10B981]"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="fp-location"
            className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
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
            className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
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
            className="mt-1 w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-base font-semibold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-100 dark:focus:border-[#10B981] sm:text-sm"
          >
            <option value="en" className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100">
              {t.history.langEn}
            </option>
            <option value="hi" className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100">
              {t.history.langHi}
            </option>
            <option value="bn" className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100">
              {t.history.langBn}
            </option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="fp-acreage"
            className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
          >
            {t.history.acreage}
          </label>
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
            className="mt-1 w-full rounded-xl border border-[#D4DFCC] bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#1B4332] focus:outline-none dark:border-slate-700 dark:focus:border-[#10B981] sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="fp-soil"
            className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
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
            className="mt-1 w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-base font-semibold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-100 dark:focus:border-[#10B981] sm:text-sm"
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
                  className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
                >
                  {soilLabel}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="fp-crop"
          className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
        >
          {t.history.primaryCrop}
        </label>
        <input
          id="fp-crop"
          type="text"
          required
          value={draft.primaryCrop}
          onChange={(e) =>
            setDraft((p) => ({ ...p, primaryCrop: e.target.value }))
          }
          className="mt-1 w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] px-3 py-2 text-sm font-semibold text-[#16241B] focus:border-[#1B4332] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#10B981]"
        />
      </div>

      <div>
        <label
          htmlFor="fp-stage"
          className="text-xs font-semibold text-[#425A4A] dark:text-slate-300"
        >
          {t.history.cropStage}
        </label>
        <input
          id="fp-stage"
          type="text"
          required
          value={draft.cropStage}
          onChange={(e) =>
            setDraft((p) => ({ ...p, cropStage: e.target.value }))
          }
          className="mt-1 w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] px-3 py-2 text-sm font-semibold text-[#16241B] focus:border-[#1B4332] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#10B981]"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#143326] disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : savedToast ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {savedToast ? t.history.profileSaved : t.history.saveProfile}
      </button>
    </form>
  );
}

export function HistoryProfileView() {
  const {
    t,
    language,
    farmProfile,
    profileLoading,
    profileError,
    refreshProfile,
    updateFarmProfile,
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
    storageSyncStatus,
    storageSyncError,
    setActiveTab,
    displayName,
    authUser,
    sessionMeta,
    isSigningOut,
    signOut,
  } = useApp();

  const [storageTab, setStorageTab] = useState<"scans" | "chats">("scans");

  const isSyncingAny =
    profileLoading ||
    scansLoading ||
    chatLoading ||
    storageSyncStatus === "syncing";

  return (
    <div className="space-y-6">
      <BackButton />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1B4332] dark:text-emerald-300">
            {t.history.title}
          </h1>
          <p className="mt-1 text-sm text-[#546B5C] dark:text-slate-400">
            {t.history.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              storageSyncStatus === "synced"
                ? "border-emerald-500/35 bg-emerald-500/12 text-[#1B4332] dark:border-emerald-500/30 dark:bg-emerald-950/70 dark:text-emerald-300"
                : storageSyncStatus === "syncing"
                  ? "border-amber-500/35 bg-amber-500/12 text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300"
                  : "border-slate-300/80 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-200"
            }`}
          >
            {storageSyncStatus === "synced" ? (
              <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : storageSyncStatus === "syncing" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
            ) : (
              <HardDrive className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
            )}
            <span>
              {storageSyncStatus === "synced"
                ? t.history.syncCloudLocal
                : storageSyncStatus === "syncing"
                  ? t.history.syncSyncing
                  : t.history.syncLocalOnly}{" "}
              • {displayName}
            </span>
          </div>

          <button
            type="button"
            disabled={isSyncingAny}
            onClick={() => {
              void refreshProfile(true);
              void refreshScans(true);
              void refreshChatHistory(true);
            }}
            aria-label={t.history.refreshSyncBtn}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4DFCC] bg-white px-3 py-1.5 text-xs font-bold text-[#1B4332] shadow-xs hover:bg-[#EDF3E8] disabled:opacity-50 dark:border-white/15 dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-[#1A2430]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncingAny ? "animate-spin" : ""}`}
            />
            {t.history.refreshSyncBtn}
          </button>
        </div>
      </div>

      {storageSyncError && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-2.5 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <span className="flex items-center gap-2">
            <Database className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{storageSyncError}</span>
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="min-w-0 space-y-5 md:col-span-5">
          {profileError && (
            <div
              role="alert"
              className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]"
            >
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                {profileError}
              </span>
              <button
                type="button"
                onClick={() => void refreshProfile(true)}
                className="rounded-lg bg-[#1B4332] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                {t.common.retry}
              </button>
            </div>
          )}
          {profileLoading ? (
            <div className="agri-glass-card space-y-4 p-5">
              <div className="shimmer-skeleton h-6 w-1/2 rounded-lg" />
              <div className="shimmer-skeleton h-10 w-full rounded-xl" />
              <div className="shimmer-skeleton h-10 w-full rounded-xl" />
              <div className="shimmer-skeleton h-10 w-full rounded-xl" />
              <div className="shimmer-skeleton h-10 w-full rounded-xl" />
            </div>
          ) : (
            <ProfileEditorForm
              key={`${farmProfile.fullName}-${farmProfile.farmLocation}-${farmProfile.preferredLanguage}`}
              initialProfile={farmProfile}
              onSave={updateFarmProfile}
            />
          )}

          {/* Session & Security Activity Card */}
          <section className="agri-glass-card space-y-3.5 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1B4332] dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                {t.history.sessionTitle}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {t.history.sessionStatusActive}
              </span>
            </div>

            <div className="space-y-2 rounded-2xl border border-emerald-950/10 bg-white/80 p-3.5 text-xs dark:border-white/[0.12] dark:bg-[#1A2430]">
              {authUser?.email && (
                <p className="truncate font-bold text-slate-900 dark:text-slate-50">
                  {authUser.email}
                </p>
              )}
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>{t.history.signedInAtLabel}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {sessionMeta
                    ? new Date(sessionMeta.loginAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>{t.history.lastActiveLabel}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {sessionMeta
                    ? new Date(sessionMeta.lastActivityAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--"}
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
                        Math.max(0, sessionMeta.lastActivityAt - sessionMeta.loginAt)
                      )
                    : "<1m"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MonitorSmartphone className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  {t.history.deviceLabel}
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {sessionMeta?.deviceLabel ?? "Web Browser"}
                </span>
              </div>
              <div className="border-t border-slate-200/70 pt-2 text-[11px] font-medium text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <span className="font-bold">{t.history.idlePolicyLabel}:</span>{" "}
                {sessionMeta?.rememberMe
                  ? t.history.idlePolicyExtended
                  : t.history.idlePolicyStandard}
              </div>
            </div>

            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => void signOut("global")}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-500/15 disabled:opacity-50 dark:text-rose-300"
            >
              {isSigningOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>{t.history.signOutAllBtn}</span>
            </button>
          </section>
        </div>

        <div className="min-w-0 md:col-span-7">
          <div className="agri-glass-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100/90 p-1 dark:bg-[#1A2430]">
                <button
                  type="button"
                  onClick={() => setStorageTab("scans")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    storageTab === "scans"
                      ? "bg-white text-[#1B4332] shadow-xs dark:bg-[#111820] dark:text-emerald-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <Leaf className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.history.storageTabScans}</span>
                  <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px]">
                    {savedScans.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStorageTab("chats")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    storageTab === "chats"
                      ? "bg-white text-[#1B4332] shadow-xs dark:bg-[#111820] dark:text-emerald-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span>{t.history.storageTabChats}</span>
                  <span className="rounded-full bg-teal-500/15 px-1.5 py-0.5 text-[10px]">
                    {chatSessions.length}
                  </span>
                </button>
              </div>

              <button
                type="button"
                disabled={storageTab === "scans" ? scansLoading : chatLoading}
                onClick={() =>
                  storageTab === "scans"
                    ? void refreshScans(true)
                    : void refreshChatHistory(true)
                }
                aria-label={t.common.sync}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] px-2.5 py-1.5 text-xs font-bold text-[#1B4332] hover:bg-[#EDF3E8] disabled:opacity-50 dark:border-white/15 dark:bg-[#1A2430] dark:text-emerald-300 dark:hover:bg-slate-800"
              >
                <RefreshCw
                  className={`h-3 w-3 ${
                    (storageTab === "scans" ? scansLoading : chatLoading)
                      ? "animate-spin"
                      : ""
                  }`}
                />
                {t.common.sync}
              </button>
            </div>

            {storageTab === "scans" ? (
              <>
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
                      className="rounded-lg bg-[#1B4332] px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      {t.common.retry}
                    </button>
                  </div>
                )}

                {scansLoading && savedScans.length === 0 ? (
                  <div className="mt-4 space-y-3 rounded-2xl border border-emerald-950/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-[#1A2430]">
                    <div className="shimmer-skeleton h-16 w-full rounded-xl" />
                    <div className="shimmer-skeleton h-16 w-full rounded-xl" />
                    <div className="shimmer-skeleton h-16 w-full rounded-xl" />
                  </div>
                ) : savedScans.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-[#D4DFCC] bg-[#FAFDF8] p-5 text-center text-xs text-[#546B5C] dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-400">
                    {t.history.noScans}
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {savedScans.map((scan) => {
                      const imgSrc = getOptimizedCloudinaryUrl(
                        scan.thumbnailUrl || scan.imageDataUrl,
                        300
                      );
                      return (
                        <div
                          key={scan.id}
                          className="flex flex-col gap-3 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-3 transition-colors duration-200 hover:bg-white dark:border-white/[0.12] dark:bg-[#1A2430] dark:hover:bg-[#1e2a38] sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-[#DDE6D5] bg-slate-100 dark:border-white/15 dark:bg-[#111820]">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={scan.diseaseName}
                                  loading="lazy"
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
                                  className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900/75 text-amber-300"
                                >
                                  <Pin className="h-2.5 w-2.5" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate text-sm font-bold text-[#16241B] dark:text-slate-100">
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
                                  {scan.isHealthy
                                    ? t.scanner.healthStatusHealthy
                                    : scan.severity}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-[#546B5C] dark:text-slate-300">
                                {scan.cropName} • {Math.round(scan.confidence)}% •{" "}
                                {new Date(
                                  scan.updatedAt || scan.timestamp
                                ).toLocaleString(
                                  language === "hi"
                                    ? "hi-IN"
                                    : language === "bn"
                                      ? "bn-IN"
                                      : "en-IN",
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
                                setInspectedScan(scan);
                                setActiveTab("scanner");
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#1B4332] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1B4332] hover:bg-[#EDF5EF] dark:border-emerald-600/60 dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-slate-800"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              {t.history.viewFullReportBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteScan(scan.id)}
                              aria-label={t.history.delete}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2] dark:border-red-800 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {t.history.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : chatLoading && chatSessions.length === 0 ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-emerald-950/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-[#1A2430]">
                <div className="shimmer-skeleton h-16 w-full rounded-xl" />
                <div className="shimmer-skeleton h-16 w-full rounded-xl" />
              </div>
            ) : chatSessions.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#D4DFCC] bg-[#FAFDF8] p-5 text-center text-xs text-[#546B5C] dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-400">
                {t.history.noSavedChatsMsg}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {chatSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col gap-3 rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] p-3 transition-colors duration-200 hover:bg-white dark:border-white/[0.12] dark:bg-[#1A2430] dark:hover:bg-[#1e2a38] sm:flex-row sm:items-center sm:justify-between"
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
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#16241B] dark:text-slate-100">
                          {session.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#546B5C] dark:text-slate-300">
                          {t.chat.messagesCount.replace(
                            "{count}",
                            String(session.messages.length)
                          )}{" "}
                          •{" "}
                          {new Date(session.updatedAt).toLocaleString(
                            language === "hi"
                              ? "hi-IN"
                              : language === "bn"
                                ? "bn-IN"
                                : "en-IN",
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
                        className="inline-flex items-center gap-1 rounded-xl border border-[#1B4332] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1B4332] hover:bg-[#EDF5EF] dark:border-emerald-600/60 dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-slate-800"
                      >
                        <History className="h-3.5 w-3.5" />
                        {t.history.openChatBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteChatSession(session.id)}
                        aria-label={t.history.delete}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2] dark:border-red-800 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t.history.delete}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

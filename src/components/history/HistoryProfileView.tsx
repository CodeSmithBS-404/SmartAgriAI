"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  History,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
  UserCheck,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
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
    setActiveTab,
    displayName,
  } = useApp();

  return (
    <div className="space-y-6">
      <BackButton />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1B4332] dark:text-emerald-300">
            {t.history.title}
          </h1>
          <p className="mt-1 text-sm text-[#546B5C] dark:text-slate-400">{t.history.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#40916C]/35 bg-[#E6F4EC] px-3 py-1 text-xs font-bold text-[#1B4332] dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <Database className="h-3.5 w-3.5 text-[#40916C]" />
            <span>
              {t.history.supabaseCloud} • {displayName}
            </span>
          </div>
          <button
            type="button"
            disabled={profileLoading || scansLoading}
            onClick={() => {
              void refreshProfile(true);
              void refreshScans(true);
            }}
            aria-label={t.common.refresh}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4DFCC] bg-white px-3 py-1.5 text-xs font-bold text-[#1B4332] shadow-xs hover:bg-[#EDF3E8] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                profileLoading || scansLoading ? "animate-spin" : ""
              }`}
            />
            {t.common.refresh}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="min-w-0 md:col-span-5">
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
        </div>

        <div className="min-w-0 md:col-span-7">
          <div className="agri-glass-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#1B4332] dark:text-emerald-300">
                <History className="h-5 w-5 text-[#40916C]" />
                {t.history.savedScansTitle} ({savedScans.length})
              </h2>
              <button
                type="button"
                disabled={scansLoading}
                onClick={() => void refreshScans(true)}
                aria-label={t.common.sync}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D4DFCC] bg-[#FAFDF8] px-2.5 py-1 text-xs font-bold text-[#1B4332] hover:bg-[#EDF3E8] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300 dark:hover:bg-slate-700"
              >
                <RefreshCw
                  className={`h-3 w-3 ${scansLoading ? "animate-spin" : ""}`}
                />
                {t.common.sync}
              </button>
            </div>

            {scansError && (
              <div
                role="alert"
                className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]"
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

            {scansLoading ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-emerald-950/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/40">
                <div className="shimmer-skeleton h-16 w-full rounded-xl" />
                <div className="shimmer-skeleton h-16 w-full rounded-xl" />
                <div className="shimmer-skeleton h-16 w-full rounded-xl" />
              </div>
            ) : savedScans.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#D4DFCC] bg-[#FAFDF8] p-4 text-center text-xs text-[#546B5C] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
                {t.history.noScans}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {savedScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex flex-col gap-3 rounded-xl border border-emerald-900/10 bg-[#FAFBF7] p-3 transition-all duration-300 hover:bg-white dark:border-emerald-400/15 dark:bg-[#0D1512]/70 dark:hover:bg-[#192822] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      {scan.imageDataUrl && (
                        <Image
                          src={getOptimizedCloudinaryUrl(scan.imageDataUrl, 300)}
                          alt={scan.diseaseName}
                          width={128}
                          height={112}
                          sizes="64px"
                          unoptimized={scan.imageDataUrl.startsWith("data:")}
                          className="h-14 w-16 shrink-0 rounded-lg border border-[#DDE6D5] object-cover dark:border-slate-700"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#16241B] dark:text-slate-100">
                          {scan.diseaseName}
                        </p>
                        <p className="text-xs text-[#546B5C] dark:text-slate-400">
                          {scan.cropName} • {scan.confidence}% •{" "}
                          {new Date(scan.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectedScan(scan);
                          setActiveTab("scanner");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#1B4332] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1B4332] hover:bg-[#EDF5EF] dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t.history.viewDetails}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteScan(scan.id)}
                        aria-label="Delete scan"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2] dark:border-red-800 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950"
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

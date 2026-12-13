"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  FileImage,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanLine,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { LeafSproutFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import { getTargetLanguageLabel } from "@/lib/language";
import { SAMPLE_LEAF_PRESETS, type SampleLeafPreset } from "@/lib/sample-leaves";
import type { DiagnosisReport } from "@/lib/types";
import { DiagnosisReportCard } from "./DiagnosisReportCard";

const MAX_DIMENSION = 1024;
const MAX_PAYLOAD_BYTES = 480 * 1024; // Keep strictly under 500 KB

async function compressImageToJpeg(
  dataUrl: string
): Promise<{ jpegDataUrl: string; base64: string } | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const origW = img.naturalWidth || img.width || 800;
        const origH = img.naturalHeight || img.height || 600;
        const longest = Math.max(origW, origH);
        const scale = longest > MAX_DIMENSION ? MAX_DIMENSION / longest : 1;

        const targetW = Math.max(1, Math.round(origW * scale));
        const targetH = Math.max(1, Math.round(origH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(undefined);
          return;
        }

        // Fill white background before JPEG export (handles transparent PNGs/SVGs)
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let quality = 0.75;
        let jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
        let base64 = jpegDataUrl.split(",")[1] || "";

        // Step down quality if a high-detail photo still exceeds ~480 KB
        while (base64.length * 0.75 > MAX_PAYLOAD_BYTES && quality > 0.35) {
          quality = Number((quality - 0.1).toFixed(2));
          jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
          base64 = jpegDataUrl.split(",")[1] || "";
        }

        resolve({ jpegDataUrl, base64 });
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = dataUrl;
  });
}

export function LeafScannerView() {
  const { t, language, inspectedScan, setInspectedScan, showError } = useApp();

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    () => inspectedScan?.imageDataUrl ?? null
  );
  const [fileBadge, setFileBadge] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string | undefined>(
    undefined
  );
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [report, setReport] = useState<DiagnosisReport | null>(
    () => inspectedScan
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const scanSteps = [
    t.scanner.scanStep1,
    t.scanner.scanStep2,
    t.scanner.scanStep3,
  ];

  useEffect(() => {
    if (!analyzing) return;
    const timer = window.setInterval(() => {
      setScanStepIndex((prev) => (prev + 1) % 3);
    }, 1350);
    return () => window.clearInterval(timer);
  }, [analyzing]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg(t.scanner.invalidImageError);
      return;
    }
    setErrorMsg(null);
    setInspectedScan(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
        setFileBadge(file.name);
        setSelectedSampleId(undefined);
        setReport(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runDiagnosis = async (targetUrl: string | null) => {
    if (!targetUrl) return;
    setScanStepIndex(0);
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const compressed = await compressImageToJpeg(targetUrl);
      if (!compressed || !compressed.base64) {
        throw new Error(t.scanner.compressError);
      }

      // Check final compressed payload size cleanly before sending
      const approxBytes = Math.ceil(compressed.base64.length * 0.75);
      if (approxBytes > 3.5 * 1024 * 1024) {
        throw new Error(t.scanner.imageTooLargeError);
      }

      const res = await fetch("/api/leaf-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: compressed.jpegDataUrl,
          rasterBase64: compressed.base64,
          mimeType: "image/jpeg",
          language: getTargetLanguageLabel(language),
        }),
      });

      if (res.status === 413) {
        throw new Error("Image is too large. Please try a smaller photo.");
      }

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const rawText = await res.text().catch(() => "");
        console.warn("[LeafScanner] Non-JSON server response:", {
          status: res.status,
          snippet: rawText.slice(0, 160),
        });
        throw new Error(
          res.status >= 500
            ? "AI servers are briefly busy—please click Retry"
            : "Unexpected server response while analyzing image. Please retry."
        );
      }

      let data: (DiagnosisReport & { error?: string }) | null = null;
      try {
        data = (await res.json()) as DiagnosisReport & { error?: string };
      } catch {
        throw new Error("Received an unreadable response from the server. Please retry.");
      }

      if (!res.ok || !data) {
        throw new Error(data?.error || "Leaf diagnosis request failed.");
      }

      setPreviewUrl(compressed.jpegDataUrl);
      setReport(data);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to analyze image with Gemini Vision.";
      setErrorMsg(msg);
      showError(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectSample = (preset: SampleLeafPreset) => {
    const localizedLabel =
      preset.id === "tomato-late-blight"
        ? t.scanner.sampleTomatoLabel
        : preset.id === "rice-blast"
          ? t.scanner.sampleRiceLabel
          : t.scanner.sampleWheatLabel;
    setInspectedScan(null);
    setPreviewUrl(preset.dataUrl);
    setFileBadge(localizedLabel);
    setSelectedSampleId(preset.id);
    setErrorMsg(null);
    void runDiagnosis(preset.dataUrl);
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    setFileBadge(null);
    setSelectedSampleId(undefined);
    setReport(null);
    setInspectedScan(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = "";
    }
  };

  const handleTryAnotherPhoto = () => {
    setReport(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <BackButton />
        <div>
          <h1 className="text-2xl font-extrabold text-[#064E3B] dark:text-emerald-300">
            {t.scanner.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.scanner.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          {/* Camera-First Mobile Capture + Desktop Drag-and-Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className={`rounded-3xl border-2 border-dashed p-4 backdrop-blur-md shadow-sm transition-all duration-300 ${
              isDragging
                ? "scale-[1.01] border-[#10B981] bg-emerald-50/90 shadow-md dark:bg-emerald-950/50"
                : "border-emerald-900/20 bg-white/90 dark:border-emerald-400/20 dark:bg-[#131E1A]/90"
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800/70">
                <Sparkles className="h-3 w-3 text-[#10B981]" />
                {t.scanner.dropzoneBadge}
              </span>
              {previewUrl && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <FileImage className="h-3 w-3 text-[#10B981]" />
                  {t.scanner.fileReadyBadge}
                </span>
              )}
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] dark:border-emerald-400/15 dark:bg-[#0D1512]">
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Selected crop leaf preview"
                    className="h-60 w-full object-contain sm:h-64"
                  />
                  {!analyzing && fileBadge && (
                    <span className="absolute bottom-2.5 left-2.5 inline-flex max-w-[75%] items-center gap-1.5 truncate rounded-full border border-emerald-900/15 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-sm dark:border-emerald-400/20 dark:bg-slate-900/90 dark:text-slate-200">
                      <FileImage className="h-3 w-3 shrink-0 text-[#10B981]" />
                      <span className="truncate">{fileBadge}</span>
                    </span>
                  )}
                  {!analyzing && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      aria-label={t.scanner.removeImage}
                      title={t.scanner.removeImage}
                      className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200 dark:hover:border-red-800 dark:hover:bg-red-950/70 dark:hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </>
              ) : (
                <div className="flex h-60 flex-col items-center justify-center p-6 text-center sm:h-64">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100/70 text-[#064E3B] ring-1 ring-emerald-200/80 dark:from-emerald-950/80 dark:to-teal-950/50 dark:text-emerald-300 dark:ring-emerald-800/70">
                    <ImagePlus className="h-7 w-7 text-[#10B981]" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
                    {t.scanner.noImagePlaceholder}
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                    {t.scanner.uploadSubtitle}
                  </p>
                </div>
              )}

              {analyzing && (
                <div className="absolute inset-0 bg-[#064E3B]/30 backdrop-blur-[1.5px]">
                  <div className="animate-scan-laser absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-emerald-300 to-transparent shadow-[0_0_20px_5px_rgba(16,185,129,0.85)]" />
                  <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-1.5">
                    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-400/30 bg-[#064E3B]/95 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#10B981]" />
                      <span className="truncate">{scanSteps[scanStepIndex]}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            step === scanStepIndex
                              ? "w-5 bg-[#10B981]"
                              : step < scanStepIndex
                                ? "w-2 bg-emerald-300/80"
                                : "w-2 bg-white/40"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 text-center">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                <UploadCloud className="h-4 w-4 text-[#10B981]" />
                {t.scanner.uploadTitle}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t.scanner.compressionHint}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-extrabold text-[#D97706] ring-1 ring-amber-200 transition hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800 dark:hover:bg-amber-950"
              >
                <Camera className="h-4 w-4" />
                {t.scanner.scanCameraBtn}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-[#064E3B] ring-1 ring-slate-200 transition hover:bg-slate-100 dark:bg-slate-800 dark:text-emerald-300 dark:ring-slate-700 dark:hover:bg-slate-700"
              >
                <ImagePlus className="h-4 w-4 text-[#10B981]" />
                {t.scanner.browseFiles}
              </button>
            </div>

            {previewUrl && (
              <button
                type="button"
                disabled={analyzing}
                onClick={handleRemoveImage}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-bold text-[#DC2626] transition hover:bg-red-100 disabled:opacity-50 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.scanner.removeImage}
              </button>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <span>{errorMsg}</span>
                </div>
                {previewUrl && (
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => void runDiagnosis(previewUrl)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d] disabled:opacity-50"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {t.common.retry}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={!previewUrl || analyzing}
              onClick={() => void runDiagnosis(previewUrl)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] px-4 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#043b2d] hover:shadow-[0_10px_24px_-8px_rgba(16,185,129,0.45)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:opacity-60 disabled:shadow-none dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:disabled:bg-slate-700 dark:disabled:text-slate-400"
            >
              {analyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ScanLine
                  className={`h-4 w-4 ${
                    !previewUrl ? "text-slate-400" : "text-[#10B981]"
                  }`}
                />
              )}
              {analyzing ? t.scanner.analyzing : t.scanner.analyzeBtn}
            </button>
          </div>

          {/* Sample Leaf Inputs */}
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm dark:border-emerald-400/15 dark:bg-[#131E1A]">
            <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
              {t.scanner.sampleLeavesTitle}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              {SAMPLE_LEAF_PRESETS.map((preset) => {
                const isSelected = selectedSampleId === preset.id;
                const localizedSample =
                  preset.id === "tomato-late-blight"
                    ? {
                        label: t.scanner.sampleTomatoLabel,
                        hint: t.scanner.sampleTomatoHint,
                      }
                    : preset.id === "rice-blast"
                      ? {
                          label: t.scanner.sampleRiceLabel,
                          hint: t.scanner.sampleRiceHint,
                        }
                      : {
                          label: t.scanner.sampleWheatLabel,
                          hint: t.scanner.sampleWheatHint,
                        };
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={analyzing}
                    onClick={() => handleSelectSample(preset)}
                    className={`flex items-center gap-3 rounded-xl p-2.5 text-left ring-1 transition-all duration-300 ${
                      isSelected
                        ? "bg-emerald-50/70 ring-[#064E3B] shadow-xs dark:bg-emerald-950/60 dark:ring-emerald-500"
                        : "bg-[#FAFBF7] ring-emerald-900/10 hover:bg-white hover:ring-[#10B981] dark:bg-[#0D1512]/70 dark:ring-emerald-400/15 dark:hover:bg-[#192822]"
                    }`}
                  >
                    <img
                      src={preset.dataUrl}
                      alt={localizedSample.label}
                      className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                        {localizedSample.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {localizedSample.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {analyzing ? (
            <div className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-emerald-400/15 dark:bg-[#131E1A]">
              <div className="shimmer-skeleton h-6 w-1/3 rounded-lg" />
              <div className="shimmer-skeleton h-8 w-2/3 rounded-lg" />
              <div className="shimmer-skeleton h-3 w-full rounded-full" />
              <div className="shimmer-skeleton h-28 w-full rounded-xl" />
              <div className="shimmer-skeleton h-40 w-full rounded-xl" />
            </div>
          ) : report ? (
            <DiagnosisReportCard
              report={report}
              onTryAnotherPhoto={handleTryAnotherPhoto}
              onResetScanner={handleRemoveImage}
              onTranslated={(translated) => {
                setReport(translated);
                setInspectedScan(translated);
              }}
            />
          ) : (
            <div className="relative flex h-full min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-900/15 bg-white/80 p-8 text-center dark:border-emerald-400/20 dark:bg-[#131E1A]/80">
              <LeafSproutFlourish className="absolute -bottom-3 -right-3 h-32 w-32 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
              <div className="flex h-14 w-14 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-emerald-50 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
                <ScanLine className="h-7 w-7 text-[#10B981]" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#064E3B] dark:text-emerald-300">
                {t.scanner.emptyStateTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {t.scanner.emptyStateDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

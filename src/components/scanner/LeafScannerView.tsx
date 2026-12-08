"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanLine,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SAMPLE_LEAF_PRESETS, type SampleLeafPreset } from "@/lib/sample-leaves";
import type { DiagnosisReport } from "@/lib/types";
import { DiagnosisReportCard } from "./DiagnosisReportCard";

async function rasterizeToPngBase64(dataUrl: string): Promise<string | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const maxDim = 800;
        const scale = Math.min(
          1,
          maxDim / Math.max(img.width || 400, img.height || 300)
        );
        canvas.width = Math.round((img.width || 400) * scale);
        canvas.height = Math.round((img.height || 300) * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        resolve(pngUrl.split(",")[1]);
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

  const [previewUrl, setPreviewUrl] = useState<string>(
    () => inspectedScan?.imageDataUrl ?? SAMPLE_LEAF_PRESETS[0].dataUrl
  );
  const [selectedSampleId, setSelectedSampleId] = useState<string | undefined>(
    () => (inspectedScan ? undefined : SAMPLE_LEAF_PRESETS[0].id)
  );
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<DiagnosisReport | null>(
    () => inspectedScan
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("Image exceeds 10MB limit.");
      return;
    }
    setErrorMsg(null);
    setInspectedScan(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
        setSelectedSampleId(undefined);
        setReport(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runDiagnosis = async (targetUrl: string) => {
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const rasterBase64 = await rasterizeToPngBase64(targetUrl);
      if (!rasterBase64) {
        throw new Error("Could not process leaf image pixels.");
      }

      const res = await fetch("/api/analyze-leaf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: targetUrl,
          rasterBase64,
          mimeType: "image/png",
          language,
        }),
      });

      const data = (await res.json()) as DiagnosisReport & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Leaf diagnosis request failed.");
      }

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
    setInspectedScan(null);
    setPreviewUrl(preset.dataUrl);
    setSelectedSampleId(preset.id);
    setErrorMsg(null);
    void runDiagnosis(preset.dataUrl);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#064E3B]">
          {t.scanner.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t.scanner.subtitle}</p>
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
            className={`rounded-2xl border-2 border-dashed p-4 shadow-sm transition ${
              isDragging
                ? "border-[#10B981] bg-emerald-50"
                : "border-slate-300 bg-white"
            }`}
          >
            <div className="relative overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200/80">
              <img
                src={previewUrl}
                alt="Selected crop leaf preview"
                className="h-60 w-full object-contain sm:h-64"
              />

              {analyzing && (
                <div className="absolute inset-0 bg-[#064E3B]/25 backdrop-blur-[1px]">
                  <div className="animate-scan-laser absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#10B981] to-transparent shadow-[0_0_16px_4px_rgba(16,185,129,0.75)]" />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#064E3B]/95 px-4 py-1.5 text-xs font-bold text-white shadow-md">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#10B981]" />
                      {t.scanner.analyzing}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 text-center">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <UploadCloud className="h-4 w-4 text-[#10B981]" />
                {t.scanner.uploadTitle}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {t.scanner.uploadSubtitle}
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
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-extrabold text-[#D97706] ring-1 ring-amber-200 transition hover:bg-amber-100"
              >
                <Camera className="h-4 w-4" />
                Scan Leaf (Camera)
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-[#064E3B] ring-1 ring-slate-200 transition hover:bg-slate-100"
              >
                <ImagePlus className="h-4 w-4 text-[#10B981]" />
                {t.scanner.browseFiles}
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={() => void runDiagnosis(previewUrl)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d] disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={analyzing}
              onClick={() => void runDiagnosis(previewUrl)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#043b2d] disabled:opacity-60"
            >
              {analyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ScanLine className="h-4 w-4 text-[#10B981]" />
              )}
              {analyzing ? t.scanner.analyzing : t.scanner.analyzeBtn}
            </button>
          </div>

          {/* Sample Leaf Inputs */}
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
            <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#064E3B]">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
              {t.scanner.sampleLeavesTitle}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              {SAMPLE_LEAF_PRESETS.map((preset) => {
                const isSelected = selectedSampleId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={analyzing}
                    onClick={() => handleSelectSample(preset)}
                    className={`flex items-center gap-3 rounded-xl p-2.5 text-left ring-1 transition ${
                      isSelected
                        ? "bg-emerald-50/70 ring-[#064E3B] shadow-xs"
                        : "bg-slate-50/70 ring-slate-200/80 hover:bg-white hover:ring-[#10B981]"
                    }`}
                  >
                    <img
                      src={preset.dataUrl}
                      alt={preset.label}
                      className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {preset.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {preset.hint}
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
            <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
              <div className="shimmer-skeleton h-6 w-1/3 rounded-lg" />
              <div className="shimmer-skeleton h-8 w-2/3 rounded-lg" />
              <div className="shimmer-skeleton h-3 w-full rounded-full" />
              <div className="shimmer-skeleton h-28 w-full rounded-xl" />
              <div className="shimmer-skeleton h-40 w-full rounded-xl" />
            </div>
          ) : report ? (
            <DiagnosisReportCard report={report} />
          ) : (
            <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#064E3B]">
                <ScanLine className="h-7 w-7 text-[#10B981]" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#064E3B]">
                {t.scanner.emptyStateTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-500">
                {t.scanner.emptyStateDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

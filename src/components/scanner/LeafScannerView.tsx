"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import NextImage from "next/image";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  FileImage,
  History,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  SunDim,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { LeafSproutFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";
import { getTargetLanguageLabel, SEVERITY_LABELS } from "@/lib/language";
import { SAMPLE_LEAF_PRESETS, type SampleLeafPreset } from "@/lib/sample-leaves";
import type { DiagnosisReport } from "@/lib/types";
import { DiagnosisReportCard } from "./DiagnosisReportCard";

const CameraCaptureModal = dynamic(
  () => import("./CameraCaptureModal").then((m) => m.CameraCaptureModal),
  { ssr: false }
);

const MAX_DIMENSION = 1024;
const MAX_PAYLOAD_BYTES = 480 * 1024; // Keep strictly under 500 KB

type ClarityStatus = "good" | "lowLight" | "blurry";
type CropHintId = "auto" | "rice" | "potato" | "tomato" | "wheat" | "mustard";
type AffectedPartId = "leaf" | "stem" | "fruit";

const CROP_HINT_IDS: CropHintId[] = [
  "auto",
  "rice",
  "potato",
  "tomato",
  "wheat",
  "mustard",
];

const AFFECTED_PART_IDS: AffectedPartId[] = ["leaf", "stem", "fruit"];

const RIPPLE_RING_CONFIGS = [
  { radius: 22, count: 10, baseDelay: 0, color: "#6EE7B7", r: 2.3 },
  { radius: 40, count: 16, baseDelay: 0.22, color: "#34D399", r: 2.2 },
  { radius: 58, count: 22, baseDelay: 0.44, color: "#2DD4BF", r: 2.1 },
  { radius: 76, count: 28, baseDelay: 0.66, color: "#34D399", r: 2.0 },
  { radius: 94, count: 36, baseDelay: 0.88, color: "#6EE7B7", r: 1.9 },
] as const;

const WATER_RIPPLE_DOTS = RIPPLE_RING_CONFIGS.flatMap((ring, ringIdx) =>
  Array.from({ length: ring.count }, (_, dotIdx) => {
    const angle = (dotIdx / ring.count) * Math.PI * 2;
    const cx = Number((110 + Math.cos(angle) * ring.radius).toFixed(2));
    const cy = Number((110 + Math.sin(angle) * ring.radius).toFixed(2));
    const dx = Number((Math.cos(angle) * 3.5).toFixed(2));
    const dy = Number((Math.sin(angle) * 3.5).toFixed(2));
    const delay = Number(
      (ring.baseDelay + (dotIdx / ring.count) * 0.12).toFixed(2)
    );
    return {
      id: `r${ringIdx}-d${dotIdx}`,
      cx,
      cy,
      dx: `${dx}px`,
      dy: `${dy}px`,
      delay: `${delay}s`,
      color: ring.color,
      r: ring.r,
    };
  })
);

async function analyzeImageClarity(dataUrl: string): Promise<ClarityStatus> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve("good");
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let lumSum = 0;
        let edgeSum = 0;
        const pixelCount = size * size;
        const gray = new Float32Array(pixelCount);

        for (let i = 0; i < pixelCount; i++) {
          const idx = i * 4;
          const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          gray[i] = lum;
          lumSum += lum;
        }

        for (let y = 0; y < size - 1; y++) {
          for (let x = 0; x < size - 1; x++) {
            const p = y * size + x;
            const dx = Math.abs(gray[p] - gray[p + 1]);
            const dy = Math.abs(gray[p] - gray[p + size]);
            edgeSum += dx + dy;
          }
        }

        const avgLum = lumSum / pixelCount;
        const avgEdge = edgeSum / ((size - 1) * (size - 1));

        if (avgLum < 52) resolve("lowLight");
        else if (avgEdge < 8.5) resolve("blurry");
        else resolve("good");
      } catch {
        resolve("good");
      }
    };
    img.onerror = () => resolve("good");
    img.src = dataUrl;
  });
}

const LIQUID_GLASS_PILL =
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white/25 dark:bg-slate-900/45 px-5 py-3 text-xs font-bold text-[#064E3B] dark:text-emerald-200 backdrop-blur-xl border border-white/40 dark:border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/30 dark:ring-white/10 hover:bg-white/45 dark:hover:bg-slate-900/65 active:scale-[0.97] transition-all sm:text-sm";

const LIQUID_GLASS_DANGER_PILL =
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white/25 dark:bg-slate-900/45 px-5 py-3 text-xs font-bold text-[#DC2626] dark:text-red-300 backdrop-blur-xl border border-white/40 dark:border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/30 dark:ring-white/10 hover:bg-red-500/15 dark:hover:bg-red-950/50 active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed sm:text-sm";

const LIQUID_GLASS_PRIMARY_CTA =
  "inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-emerald-500/85 hover:bg-emerald-500 px-5 py-3 text-sm font-bold text-white backdrop-blur-xl border border-emerald-300/40 shadow-[0_8px_24px_rgba(16,185,129,0.28)] ring-1 ring-inset ring-white/25 active:scale-[0.97] transition-all disabled:scale-100 disabled:bg-slate-300/60 dark:disabled:bg-slate-800/60 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:border-white/30 dark:disabled:border-white/10 disabled:shadow-none disabled:cursor-not-allowed";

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
  const {
    t,
    language,
    inspectedScan,
    setInspectedScan,
    savedScans,
    scansLoading,
    scansError,
    refreshScans,
    recordCompletedScan,
    saveScan,
    deleteScan,
    showToast,
    showError,
  } = useApp();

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
  const [clarityStatus, setClarityStatus] = useState<ClarityStatus | null>(null);
  const [cropHint, setCropHint] = useState<CropHintId>("auto");
  const [affectedPart, setAffectedPart] = useState<AffectedPartId>("leaf");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<
    "all" | "healthy" | "attention"
  >("all");

  type CameraStatus = "checking" | "available" | "unavailable" | "denied";
  type CameraReason = "none" | "unsupported" | "noDevice" | "denied" | "busy";

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("checking");
  const [cameraReason, setCameraReason] = useState<CameraReason>("none");
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraOpening, setCameraOpening] = useState(false);
  const [cameraSwitching, setCameraSwitching] = useState(false);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const stopCameraStream = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const closeCameraModal = useCallback(() => {
    stopCameraStream();
    setCameraModalOpen(false);
    setCameraSwitching(false);
  }, [stopCameraStream]);

  const checkCameraAvailability = useCallback(async () => {
    if (
      typeof window === "undefined" ||
      !window.isSecureContext ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraStatus("unavailable");
      setCameraReason("unsupported");
      setVideoDevices([]);
      return false;
    }

    let permState: PermissionState | null = null;
    try {
      if (navigator.permissions?.query) {
        const status = await navigator.permissions.query({
          name: "camera" as PermissionName,
        });
        permState = status.state;
      }
    } catch {
      // Browsers such as Safari/Firefox may not support camera permission query
    }

    if (permState === "denied") {
      setCameraStatus("denied");
      setCameraReason("denied");
      return false;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === "videoinput");
      setVideoDevices(videoInputs);
      if (videoInputs.length === 0) {
        setCameraStatus("unavailable");
        setCameraReason("noDevice");
        return false;
      }
      setCameraStatus("available");
      setCameraReason((prev) => (prev === "busy" ? "busy" : "none"));
      return true;
    } catch {
      setCameraStatus("available");
      return true;
    }
  }, []);

  useEffect(() => {
    let active = true;
    let permStatus: PermissionStatus | null = null;

    const syncAvailability = () => {
      if (active) {
        void checkCameraAvailability();
      }
    };

    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      await checkCameraAvailability();
      try {
        if (navigator.permissions?.query) {
          permStatus = await navigator.permissions.query({
            name: "camera" as PermissionName,
          });
          if (active) {
            permStatus.onchange = syncAvailability;
          }
        }
      } catch {
        // Ignore unsupported Permissions API query
      }
    };

    void init();
    navigator.mediaDevices?.addEventListener?.("devicechange", syncAvailability);

    return () => {
      active = false;
      navigator.mediaDevices?.removeEventListener?.(
        "devicechange",
        syncAvailability
      );
      if (permStatus) {
        permStatus.onchange = null;
      }
      stopCameraStream();
    };
  }, [checkCameraAvailability, stopCameraStream]);

  useEffect(() => {
    if (!cameraModalOpen) return;
    const videoEl = videoRef.current;
    const stream = cameraStreamRef.current;
    if (videoEl && stream) {
      videoEl.srcObject = stream;
      void videoEl.play().catch(() => {});
    }
  }, [cameraModalOpen, activeDeviceId, facingMode]);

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
        const resultUrl = reader.result;
        setPreviewUrl(resultUrl);
        setFileBadge(file.name);
        setSelectedSampleId(undefined);
        setReport(null);
        void analyzeImageClarity(resultUrl).then((status) => {
          setClarityStatus(status);
        });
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

      const cropHintText =
        cropHint === "auto"
          ? undefined
          : t.cropStage[`crop_${cropHint}`];

      const res = await fetch("/api/leaf-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: compressed.jpegDataUrl,
          rasterBase64: compressed.base64,
          mimeType: "image/jpeg",
          language: getTargetLanguageLabel(language),
          cropHint: cropHintText,
          affectedPart,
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

      let data: (DiagnosisReport & { error?: string; saveError?: string }) | null =
        null;
      try {
        data = (await res.json()) as DiagnosisReport & {
          error?: string;
          saveError?: string;
        };
      } catch {
        throw new Error("Received an unreadable response from the server. Please retry.");
      }

      if (!res.ok || !data) {
        throw new Error(data?.error || "Leaf diagnosis request failed.");
      }

      const finalReport: DiagnosisReport = {
        ...data,
        imageDataUrl: data.imageDataUrl || compressed.jpegDataUrl,
      };
      setPreviewUrl(finalReport.imageDataUrl);
      setReport(finalReport);

      if (finalReport.isPlant) {
        // Immediately mirror into AppContext & localStorage so Scan History updates reliably
        recordCompletedScan(finalReport);

        if (finalReport.savedToHistory) {
          showToast(t.scanner.scanSavedToast, "success");
          void refreshScans(true);
        } else {
          const clientSaved = await saveScan(finalReport);
          if (clientSaved) {
            showToast(t.scanner.scanSavedToast, "success");
            void refreshScans(true);
          } else {
            showToast(
              t("scanner.savedLocalFallbackToast", {
                reason: data.saveError || "cloud_sync_pending",
              }),
              "info"
            );
          }
        }
      }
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
    setClarityStatus("good");
    setErrorMsg(null);
    void runDiagnosis(preset.dataUrl);
  };

  const openCameraModal = useCallback(
    async (options?: {
      targetFacing?: "environment" | "user";
      targetDeviceId?: string;
      switching?: boolean;
    }) => {
      if (
        typeof window === "undefined" ||
        !window.isSecureContext ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setCameraStatus("unavailable");
        setCameraReason("unsupported");
        return;
      }

      stopCameraStream();
      if (options?.switching) {
        setCameraSwitching(true);
      } else {
        setCameraOpening(true);
      }

      const nextFacing = options?.targetFacing ?? facingMode;
      const primaryConstraints: MediaStreamConstraints = options?.targetDeviceId
        ? {
            video: {
              deviceId: { exact: options.targetDeviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          }
        : {
            video: {
              facingMode: { ideal: nextFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          };

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
        } catch (err) {
          const errName = err instanceof DOMException ? err.name : "";
          if (
            errName === "OverconstrainedError" ||
            errName === "ConstraintNotSatisfiedError"
          ) {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          } else {
            throw err;
          }
        }

        cameraStreamRef.current = stream;
        const trackSettings = stream.getVideoTracks()[0]?.getSettings?.();
        setActiveDeviceId(
          trackSettings?.deviceId ?? options?.targetDeviceId ?? null
        );
        setFacingMode(nextFacing);
        setCameraStatus("available");
        setCameraReason("none");
        setCameraModalOpen(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }

        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          setVideoDevices(devices.filter((d) => d.kind === "videoinput"));
        } catch {
          // Ignore post-permission enumerateDevices failure
        }
      } catch (err) {
        stopCameraStream();
        setCameraModalOpen(false);
        const errName = err instanceof DOMException ? err.name : "";

        if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
          setCameraStatus("unavailable");
          setCameraReason("noDevice");
        } else if (
          errName === "NotAllowedError" ||
          errName === "PermissionDeniedError"
        ) {
          setCameraStatus("denied");
          setCameraReason("denied");
        } else if (
          errName === "NotReadableError" ||
          errName === "TrackStartError" ||
          errName === "AbortError"
        ) {
          setCameraStatus("available");
          setCameraReason("busy");
        } else {
          setCameraStatus("unavailable");
          setCameraReason("noDevice");
        }
      } finally {
        setCameraOpening(false);
        setCameraSwitching(false);
      }
    },
    [facingMode, stopCameraStream]
  );

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], "leaf-capture.jpg", {
          type: "image/jpeg",
        });
        handleFile(capturedFile);
        closeCameraModal();
      },
      "image/jpeg",
      0.92
    );
  };

  const handleSwitchCamera = () => {
    if (videoDevices.length <= 1) return;
    const currentIndex = videoDevices.findIndex(
      (d) => d.deviceId && d.deviceId === activeDeviceId
    );
    const nextDevice =
      videoDevices[(currentIndex + 1 + videoDevices.length) % videoDevices.length];
    if (nextDevice?.deviceId) {
      void openCameraModal({
        targetDeviceId: nextDevice.deviceId,
        switching: true,
      });
    } else {
      const toggled = facingMode === "environment" ? "user" : "environment";
      void openCameraModal({ targetFacing: toggled, switching: true });
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    setFileBadge(null);
    setSelectedSampleId(undefined);
    setClarityStatus(null);
    setReport(null);
    setInspectedScan(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="min-w-0 space-y-5 md:col-span-5">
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
            className={`rounded-3xl border-2 border-dashed p-4 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85),0_10px_32px_-10px_rgba(15,45,35,0.10)] transition-all duration-300 ${
              isDragging
                ? "scale-[1.01] border-[#10B981] bg-emerald-50/85 shadow-md dark:bg-emerald-950/50"
                : "border-emerald-900/20 bg-white/62 dark:border-white/15 dark:bg-slate-900/52"
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300">
                <Sparkles className="h-3 w-3 text-[#10B981]" />
                {t.scanner.dropzoneBadge}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {previewUrl && clarityStatus && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                      clarityStatus === "good"
                        ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/25 dark:text-emerald-300"
                        : "bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300"
                    }`}
                  >
                    {clarityStatus === "good" ? (
                      <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <SunDim className="h-3 w-3 text-amber-500" />
                    )}
                    {clarityStatus === "good"
                      ? t.scanner.clarityGood
                      : clarityStatus === "lowLight"
                        ? t.scanner.clarityLowLight
                        : t.scanner.clarityBlurry}
                  </span>
                )}
                {previewUrl && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800/75 dark:text-slate-300">
                    <FileImage className="h-3 w-3 text-[#10B981]" />
                    {t.scanner.fileReadyBadge}
                  </span>
                )}
              </div>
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
                <div className="pointer-events-none absolute inset-0 overflow-hidden bg-slate-950/35 backdrop-blur-[2px]">
                  {/* Centered Circular Dot Water-Ripple Wave Matrix */}
                  <div className="absolute inset-0 flex items-center justify-center pb-8">
                    {/* 2 Soft Companion Translucent Water-Ripple Rings */}
                    <div
                      aria-hidden="true"
                      className="animate-wave-ripple absolute h-44 w-44 rounded-full border border-emerald-400/45 bg-emerald-400/5 shadow-[0_0_24px_rgba(52,211,153,0.3)] sm:h-52 sm:w-52"
                    />
                    <div
                      aria-hidden="true"
                      className="animate-wave-ripple-delayed absolute h-44 w-44 rounded-full border border-teal-300/40 bg-teal-400/5 sm:h-52 sm:w-52"
                    />

                    {/* 5 Concentric Dot Rings (10, 16, 22, 28, 36 dots) with Outward Water-Ripple Crest */}
                    <svg
                      viewBox="0 0 220 220"
                      aria-hidden="true"
                      className="h-52 w-52 sm:h-64 sm:w-64"
                      style={{
                        filter: "drop-shadow(0 0 6px rgba(52, 211, 153, 0.55))",
                      }}
                    >
                      {/* Luminous center water-drop origin */}
                      <circle
                        cx="110"
                        cy="110"
                        r="4.5"
                        fill="#6EE7B7"
                        className="animate-dot-pulse"
                      />
                      {WATER_RIPPLE_DOTS.map((dot) => (
                        <circle
                          key={dot.id}
                          cx={dot.cx}
                          cy={dot.cy}
                          r={dot.r}
                          fill={dot.color}
                          className="animate-dot-ripple-wave"
                          style={
                            {
                              animationDelay: dot.delay,
                              "--dx": dot.dx,
                              "--dy": dot.dy,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </svg>
                  </div>

                  {/* Floating Live Stage Telemetry Pill */}
                  <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-1.5">
                    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/40 bg-slate-900/60 px-4 py-1.5 text-xs font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/25 backdrop-blur-xl">
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-emerald-300" />
                      <span className="truncate">{scanSteps[scanStepIndex]}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            step === scanStepIndex
                              ? "w-5 bg-emerald-300"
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

            {/* Interactive Crop Hint & Affected Part Quick Chips */}
            <div className="mt-3.5 space-y-2 rounded-2xl border border-white/60 bg-white/45 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/35">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.scanner.cropHintLabel}
                </p>
                <div className="agri-thin-scrollbar mt-1.5 flex gap-1.5 overflow-x-auto pb-1">
                  {CROP_HINT_IDS.map((cid) => {
                    const active = cropHint === cid;
                    const label =
                      cid === "auto"
                        ? t.scanner.hintAuto
                        : t.cropStage[`crop_${cid}`];
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setCropHint(cid)}
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-all active:scale-[0.97] ${
                          active
                            ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500"
                            : "border border-white/60 bg-white/65 text-slate-700 hover:bg-emerald-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.scanner.affectedPartLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  {AFFECTED_PART_IDS.map((pid) => {
                    const active = affectedPart === pid;
                    const label =
                      pid === "leaf"
                        ? t.scanner.partLeaf
                        : pid === "stem"
                          ? t.scanner.partStem
                          : t.scanner.partFruit;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setAffectedPart(pid)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-all active:scale-[0.97] ${
                          active
                            ? "bg-teal-600 text-white shadow-xs dark:bg-teal-500"
                            : "border border-white/60 bg-white/65 text-slate-700 hover:bg-emerald-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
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

            <div className="mt-4 space-y-2.5 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-emerald-900/10 p-2.5 dark:from-emerald-950/60 dark:to-slate-900/70">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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

                <button
                  type="button"
                  disabled={
                    cameraOpening ||
                    cameraStatus === "unavailable" ||
                    cameraStatus === "denied"
                  }
                  onClick={() => void openCameraModal()}
                  className={`${LIQUID_GLASS_PILL} w-full text-amber-800 dark:text-amber-300 disabled:scale-100 disabled:cursor-not-allowed disabled:border-white/30 disabled:bg-slate-300/60 disabled:text-slate-500 disabled:opacity-60 disabled:shadow-none dark:disabled:border-white/10 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-400`}
                >
                  {cameraOpening ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#D97706] dark:text-amber-300" />
                  ) : (
                    <Camera
                      className={`h-4 w-4 shrink-0 ${
                        cameraStatus === "unavailable" || cameraStatus === "denied"
                          ? "text-slate-400"
                          : "text-[#D97706] dark:text-amber-300"
                      }`}
                    />
                  )}
                  <span className="truncate">
                    {cameraOpening
                      ? t.scanner.cameraOpeningBtn
                      : t.scanner.scanCameraBtn}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`${LIQUID_GLASS_PILL} w-full`}
                >
                  <ImagePlus className="h-4 w-4 shrink-0 text-[#10B981]" />
                  <span className="truncate">{t.scanner.browseFiles}</span>
                </button>
              </div>

              {cameraReason !== "none" && (
                <div
                  role="status"
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 text-xs font-semibold ring-1 ${
                    cameraReason === "denied" || cameraReason === "busy"
                      ? "bg-amber-50/90 text-amber-900 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:ring-amber-800"
                      : "bg-slate-100/90 text-slate-600 ring-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:ring-slate-700"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {cameraReason === "denied"
                        ? t.scanner.cameraDeniedNotice
                        : cameraReason === "busy"
                          ? t.scanner.cameraBusyNotice
                          : t.scanner.cameraUnavailableNotice}
                    </span>
                  </span>
                  {(cameraReason === "denied" || cameraReason === "busy") && (
                    <button
                      type="button"
                      onClick={() => {
                        setCameraReason("none");
                        void checkCameraAvailability().then((ok) => {
                          if (ok) void openCameraModal();
                        });
                      }}
                      className="inline-flex min-h-[28px] items-center gap-1 rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <RefreshCw className="h-3 w-3" />
                      {t.common.retry}
                    </button>
                  )}
                </div>
              )}

              {previewUrl && (
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleRemoveImage}
                  className={`${LIQUID_GLASS_DANGER_PILL} w-full`}
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                  <span>{t.scanner.removeImage}</span>
                </button>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200 dark:bg-red-950/70 dark:text-red-200 dark:ring-red-800"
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
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d] disabled:opacity-50"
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
                className={LIQUID_GLASS_PRIMARY_CTA}
              >
                {analyzing ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <ScanLine
                    className={`h-4 w-4 shrink-0 ${
                      !previewUrl ? "text-slate-400" : "text-white"
                    }`}
                  />
                )}
                <span>{analyzing ? t.scanner.analyzing : t.scanner.analyzeBtn}</span>
              </button>
            </div>
          </div>

          {/* Sample Leaf Inputs */}
          <div className="agri-glass-card p-4">
            <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
              {t.scanner.sampleLeavesTitle}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:grid-cols-1">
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

        <div className="min-w-0 md:col-span-7">
          {analyzing ? (
            <div className="agri-glass-card space-y-4 p-6">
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
            <div className="agri-glass-card relative flex h-full min-h-[380px] flex-col items-center justify-center overflow-hidden border-2 border-dashed border-emerald-900/15 p-8 text-center dark:border-white/15">
              <LeafSproutFlourish className="absolute -bottom-3 -right-3 h-32 w-32 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
              <div className="flex h-14 w-14 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-emerald-50 text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300">
                <ScanLine className="h-7 w-7 text-[#10B981]" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-slate-50">
                {t.scanner.emptyStateTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
                {t.scanner.emptyStateDesc}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Scan History Section (Cloudinary + Postgres) */}
      <section className="agri-glass-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-slate-50">
              <History className="h-5 w-5 text-[#10B981]" />
              {t.scanner.scanHistoryTitle}
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25">
                {savedScans.length}
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {t.scanner.scanHistorySubtitle}
            </p>
          </div>

          <button
            type="button"
            disabled={scansLoading}
            onClick={() => void refreshScans(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-950/15 bg-white/60 px-3.5 py-1.5 text-xs font-bold text-[#064E3B] backdrop-blur-md transition hover:bg-emerald-50 active:scale-[0.97] disabled:opacity-50 dark:border-white/15 dark:bg-slate-900/60 dark:text-emerald-300 dark:hover:bg-slate-800/80"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${scansLoading ? "animate-spin" : ""}`}
            />
            {t.common.refresh}
          </button>
        </div>

        {/* Interactive Scan History Filter Chips */}
        {savedScans.length > 0 && (
          <div className="mt-3.5 flex snap-x items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
            {(
              [
                {
                  id: "all",
                  label: t.scanner.filterAll,
                  count: savedScans.length,
                },
                {
                  id: "healthy",
                  label: t.scanner.filterHealthy,
                  count: savedScans.filter((s) => s.isHealthy).length,
                },
                {
                  id: "attention",
                  label: t.scanner.filterAttention,
                  count: savedScans.filter((s) => !s.isHealthy).length,
                },
              ] as const
            ).map((chip) => {
              const active = historyFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setHistoryFilter(chip.id)}
                  className={`inline-flex min-h-[36px] shrink-0 snap-start items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-all active:scale-[0.97] ${
                    active
                      ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-500/85 dark:text-white"
                      : "border border-emerald-950/10 bg-white/60 text-slate-700 hover:bg-emerald-50/70 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span>{chip.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {scansError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B] dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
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

        {scansLoading && savedScans.length === 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white/60 p-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/50"
              >
                <div className="shimmer-skeleton h-32 w-full rounded-xl" />
                <div className="shimmer-skeleton mt-3 h-3 w-1/3 rounded" />
                <div className="shimmer-skeleton mt-2 h-4 w-2/3 rounded" />
                <div className="shimmer-skeleton mt-3 h-8 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : savedScans.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-emerald-950/15 bg-white/50 p-6 text-center text-xs leading-relaxed text-slate-600 dark:border-white/15 dark:bg-slate-900/40 dark:text-slate-400 sm:text-sm">
            {t.scanner.scanHistoryEmpty}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {(historyFilter === "all"
              ? savedScans
              : historyFilter === "healthy"
                ? savedScans.filter((s) => s.isHealthy)
                : savedScans.filter((s) => !s.isHealthy)
            ).map((scan) => {
              const sevLabel = scan.isHealthy
                ? t.scanner.healthStatusHealthy
                : (SEVERITY_LABELS[language][scan.severity] ?? scan.severity);
              const sevBadgeClass = scan.isHealthy
                ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800"
                : scan.severity === "Critical"
                  ? "bg-red-50 text-[#DC2626] ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800"
                  : scan.severity === "Moderate"
                    ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
                    : "bg-emerald-50 text-[#10B981] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800";

              return (
                <article
                  key={scan.id}
                  className="agri-glass-interactive flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative h-36 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                      {scan.imageDataUrl ? (
                        <NextImage
                          src={getOptimizedCloudinaryUrl(scan.imageDataUrl, 600)}
                          alt={scan.diseaseName}
                          width={600}
                          height={360}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          unoptimized={scan.imageDataUrl.startsWith("data:")}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <FileImage className="h-8 w-8" />
                        </div>
                      )}
                      <span
                        className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold backdrop-blur-md ${sevBadgeClass}`}
                      >
                        {scan.isHealthy && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {sevLabel}
                      </span>
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
                        {scan.confidence}%
                      </span>
                    </div>

                    <div className="p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
                        {scan.cropName}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-extrabold text-slate-900 dark:text-slate-100">
                        {scan.diseaseName}
                      </h3>
                      {scan.summary && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {scan.summary}
                        </p>
                      )}
                      <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{new Date(scan.timestamp).toLocaleString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-emerald-900/10 px-3.5 py-2.5 dark:border-emerald-400/15">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewUrl(scan.imageDataUrl || null);
                        setFileBadge(scan.cropName);
                        setSelectedSampleId(undefined);
                        setErrorMsg(null);
                        setReport(scan);
                        setInspectedScan(scan);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#064E3B] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t.scanner.viewReport}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteScan(scan.id)}
                      aria-label={t.scanner.deleteScan}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border border-red-200 bg-red-50/80 px-3 py-1.5 text-xs font-bold text-[#DC2626] transition hover:bg-red-100 dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t.scanner.deleteScan}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <CameraCaptureModal
        open={cameraModalOpen}
        videoRef={videoRef}
        canSwitchCamera={videoDevices.length > 1}
        switching={cameraSwitching}
        title={t.scanner.cameraLiveTitle}
        hint={t.scanner.cameraLiveHint}
        captureLabel={t.scanner.capturePhotoBtn}
        switchLabel={t.scanner.switchCameraBtn}
        cancelLabel={t.scanner.cancelCameraBtn}
        onCapture={handleCapturePhoto}
        onSwitchCamera={handleSwitchCamera}
        onClose={closeCameraModal}
      />
    </div>
  );
}

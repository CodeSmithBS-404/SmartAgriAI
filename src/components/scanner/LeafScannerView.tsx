"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  FileImage,
  GitCompare,
  Globe,
  HardDrive,
  ImagePlus,
  Loader2,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Share2,
  ShieldCheck,
  Sparkles,
  SunDim,
  TrendingDown,
  X,
} from "lucide-react";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { BackButton } from "@/components/common/BackButton";
import { LeafSproutFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import {
  analyzeLeafImageQuality,
  computeFarmDiseaseTrend,
  type LeafImageQualityReport,
} from "@/lib/dsa/leafAnalytics";
import {
  formatBytesCompact,
  prepareLeafImages,
  prepareLeafPreviewBlob,
} from "@/lib/imagePrep";
import { getTargetLanguageLabel } from "@/lib/language";
import { SAMPLE_LEAF_PRESETS, type SampleLeafPreset } from "@/lib/sample-leaves";
import type { DiagnosisReport } from "@/lib/types";
import { DiagnosisReportCard } from "./DiagnosisReportCard";
import { ScanHistoryRail } from "./ScanHistoryRail";

const CameraCaptureModal = dynamic(
  () => import("./CameraCaptureModal").then((m) => m.CameraCaptureModal),
  { ssr: false }
);

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

type ClarityStatus = "good" | "lowLight" | "blurry";
type CropHintId =
  | "auto"
  | "rice"
  | "potato"
  | "wheat"
  | "mustard"
  | "tomato"
  | "brinjal";
type AffectedPartId = "leaf" | "stem" | "fruit" | "root";

const CROP_HINT_IDS: CropHintId[] = [
  "auto",
  "rice",
  "potato",
  "wheat",
  "mustard",
  "tomato",
  "brinjal",
];

const AFFECTED_PART_IDS: AffectedPartId[] = ["leaf", "stem", "fruit", "root"];

const LIQUID_GLASS_PILL =
  "inline-flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-2xl bg-white/85 dark:bg-slate-900/75 px-3 py-2.5 text-sm font-bold text-[#064E3B] dark:text-emerald-200 border border-emerald-950/15 dark:border-white/15 shadow-xs hover:bg-emerald-50/95 dark:hover:bg-slate-800/85 active:scale-[0.98] transition-[background-color,border-color,transform] disabled:opacity-50 disabled:cursor-not-allowed";

const LIQUID_GLASS_PRIMARY_CTA =
  "inline-flex w-full min-w-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#064E3B] to-teal-700 hover:brightness-110 px-3 py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(16,185,129,0.28)] active:scale-[0.98] transition-[transform,filter] disabled:scale-100 disabled:bg-none disabled:bg-slate-300/70 dark:disabled:bg-slate-800/70 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed dark:from-emerald-600 dark:to-teal-600";

export function LeafScannerView() {
  const {
    t,
    language,
    location,
    weather,
    inspectedScan,
    setInspectedScan,
    savedScans,
    scansLoading,
    scansError,
    storageSyncStatus,
    refreshScans,
    recordCompletedScan,
    saveScan,
    renameScan,
    togglePinScan,
    deleteScan,
    clearAllScans,
    askFollowUpInChat,
    startNewScanSignal,
    showToast,
    showError,
  } = useApp();

  const isClient = useIsClient();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [shareScanTarget, setShareScanTarget] = useState<DiagnosisReport | null>(
    null
  );
  const [copiedShare, setCopiedShare] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    () => inspectedScan?.imageDataUrl ?? inspectedScan?.thumbnailUrl ?? null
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
  const [qualityReport, setQualityReport] =
    useState<LeafImageQualityReport | null>(null);
  const [compressedSizeLabel, setCompressedSizeLabel] = useState<string | null>(
    null
  );
  const [cropHint, setCropHint] = useState<CropHintId>("auto");
  const [affectedPart, setAffectedPart] = useState<AffectedPartId>("leaf");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(
    null
  );
  const [capturedCropSquare, setCapturedCropSquare] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);
  const diagnoseBtnRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const reportSectionRef = useRef<HTMLElement | null>(null);
  const rightResultsRef = useRef<HTMLDivElement | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);
  const capturedObjectUrlRef = useRef<string | null>(null);

  const setManagedPreviewUrl = useCallback(
    (nextUrl: string | null, isObjectUrl = false) => {
      if (
        previewObjectUrlRef.current &&
        previewObjectUrlRef.current !== nextUrl
      ) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
      if (isObjectUrl && nextUrl?.startsWith("blob:")) {
        previewObjectUrlRef.current = nextUrl;
      }
      setPreviewUrl(nextUrl);
    },
    []
  );

  const setManagedCapturedUrl = useCallback(
    (nextUrl: string | null, isObjectUrl = false) => {
      if (
        capturedObjectUrlRef.current &&
        capturedObjectUrlRef.current !== nextUrl
      ) {
        URL.revokeObjectURL(capturedObjectUrlRef.current);
        capturedObjectUrlRef.current = null;
      }
      if (isObjectUrl && nextUrl?.startsWith("blob:")) {
        capturedObjectUrlRef.current = nextUrl;
      }
      setCapturedPreviewUrl(nextUrl);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
      if (capturedObjectUrlRef.current) {
        URL.revokeObjectURL(capturedObjectUrlRef.current);
        capturedObjectUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const paused = Boolean(
      cameraModalOpen || compareModalOpen || shareScanTarget
    );
    window.dispatchEvent(
      new CustomEvent("smartagri:bg-pause", { detail: { paused } })
    );
    return () => {
      if (paused) {
        window.dispatchEvent(
          new CustomEvent("smartagri:bg-pause", { detail: { paused: false } })
        );
      }
    };
  }, [cameraModalOpen, compareModalOpen, shareScanTarget]);

  useEffect(() => {
    if (startNewScanSignal === 0) return;
    const timer = window.setTimeout(() => {
      setManagedPreviewUrl(null);
      setFileBadge(null);
      setSelectedSampleId(undefined);
      setClarityStatus(null);
      setReport(null);
      setInspectedScan(null);
      setErrorMsg(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [startNewScanSignal, setInspectedScan, setManagedPreviewUrl]);

  const stopCameraStream = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchSupported(false);
    setTorchOn(false);
  }, []);

  const closeCameraModal = useCallback(() => {
    stopCameraStream();
    setManagedCapturedUrl(null);
    setCapturedCropSquare(false);
    setCameraModalOpen(false);
    setCameraSwitching(false);
  }, [stopCameraStream, setManagedCapturedUrl]);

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
    if (!cameraModalOpen || capturedPreviewUrl) return;
    const videoEl = videoRef.current;
    const stream = cameraStreamRef.current;
    if (videoEl && stream) {
      videoEl.srcObject = stream;
      void videoEl.play().catch(() => {});
    }
  }, [cameraModalOpen, capturedPreviewUrl, activeDeviceId, facingMode]);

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
    if (
      !file.type.startsWith("image/") &&
      !/\.(heic|heif|jpg|jpeg|png|webp)$/i.test(file.name)
    ) {
      setErrorMsg(t.scanner.invalidImageError);
      return;
    }
    setErrorMsg(null);
    setInspectedScan(null);
    setCompressedSizeLabel(null);
    setQualityReport(null);

    const rawObjectUrl = URL.createObjectURL(file);
    setManagedPreviewUrl(rawObjectUrl, true);
    setFileBadge(file.name);
    setSelectedSampleId(undefined);
    setReport(null);

    void Promise.all([
      analyzeLeafImageQuality(rawObjectUrl),
      prepareLeafPreviewBlob(rawObjectUrl),
    ]).then(([qReport, prepared]) => {
      // Skip if user already cleared or swapped image while preparing
      if (previewObjectUrlRef.current !== rawObjectUrl) return;
      setQualityReport(qReport);
      setClarityStatus(qReport.clarityStatus);
      if (prepared?.previewBlob) {
        const compressedUrl = URL.createObjectURL(prepared.previewBlob);
        setManagedPreviewUrl(compressedUrl, true);
        setCompressedSizeLabel(formatBytesCompact(prepared.compressedBytes));
      }
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        window.requestAnimationFrame(() => {
          diagnoseBtnRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        });
      }
    });
  };

  const runDiagnosis = async (targetUrl: string | null) => {
    if (!targetUrl) return;
    setScanStepIndex(0);
    setAnalyzing(true);
    setErrorMsg(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const prepared = await prepareLeafImages(targetUrl);
      if (!prepared || !prepared.analysisBase64) {
        throw new Error(t.scanner.compressError);
      }

      const approxBytes = Math.ceil(prepared.analysisBase64.length * 0.75);
      if (approxBytes > 3.5 * 1024 * 1024) {
        throw new Error(t.scanner.imageTooLargeError);
      }

      setPreviewUrl(prepared.analysisDataUrl);
      setCompressedSizeLabel(formatBytesCompact(prepared.compressedBytes));

      const cropHintText =
        cropHint === "auto"
          ? "Auto-Detect"
          : cropHint === "brinjal"
            ? t.scanner.hintBrinjal
            : t.cropStage[`crop_${cropHint}`];

      const locationText = [location.city, location.state]
        .filter(Boolean)
        .join(", ");
      const weatherSummary = weather
        ? `${Math.round(weather.currentTemp)}°C, ${Math.round(weather.rainRiskPercent)}% rain, ${Math.round(weather.windKmh)} km/h wind, ${Math.round(weather.humidity)}% humidity`
        : undefined;

      const res = await fetch("/api/diagnose", {
        method: "POST",
        credentials: "include",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: prepared.analysisBase64,
          imageDataUrl: prepared.analysisDataUrl,
          thumbnailDataUrl: prepared.thumbnailDataUrl,
          clarityStatus: clarityStatus || undefined,
          mimeType: "image/jpeg",
          language: getTargetLanguageLabel(language),
          cropHint: cropHintText,
          affectedPart,
          location: locationText || undefined,
          weatherSummary,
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
            ? "AI servers are briefly busy—please click Retry Diagnosis"
            : `Unexpected server response (${res.status}) while analyzing image. Please retry.`
        );
      }

      let data:
        | (DiagnosisReport & {
            error?: string;
            saveError?: string;
            savedToCloud?: boolean;
            cloudError?: string;
          })
        | null = null;
      try {
        data = (await res.json()) as DiagnosisReport & {
          error?: string;
          saveError?: string;
          savedToCloud?: boolean;
          cloudError?: string;
        };
      } catch {
        throw new Error(
          "Received an unreadable response from the server. Please retry."
        );
      }

      if (!res.ok || !data) {
        throw new Error(
          data?.error || `Leaf diagnosis failed (${res.status}). Please retry.`
        );
      }

      const permanentImage =
        data.imageDataUrl && !data.imageDataUrl.startsWith("blob:")
          ? data.imageDataUrl
          : prepared.analysisDataUrl;
      const permanentThumb =
        data.thumbnailUrl && !data.thumbnailUrl.startsWith("blob:")
          ? data.thumbnailUrl
          : prepared.thumbnailDataUrl;

      const finalReport: DiagnosisReport = {
        ...data,
        imageDataUrl: permanentImage,
        thumbnailUrl: permanentThumb,
        clarityStatus: data.clarityStatus || clarityStatus || undefined,
        affectedPart: data.affectedPart || affectedPart,
        savedToCloud: data.savedToCloud ?? data.savedToHistory,
        cloudError: data.cloudError || data.saveError,
      };
      setPreviewUrl(finalReport.imageDataUrl);
      setReport(finalReport);

      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => {
          rightResultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      }

      if (finalReport.isPlant) {
        // Save immediately into AppContext/IndexedDB and sync Cloudinary + Supabase in background
        recordCompletedScan(finalReport);
        void saveScan(finalReport).then((saved) => {
          if (saved) {
            showToast(t.scanner.scanSavedToast, "success");
          } else {
            showToast(
              t("scanner.savedLocalFallbackToast", {
                reason: "cloud_sync_pending",
              }),
              "info"
            );
          }
        });
      }
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === "AbortError"
          ? "Diagnosis request timed out after 25s. Please tap Retry Diagnosis."
          : err instanceof Error
            ? err.message
            : "Unable to analyze image with Gemini Vision.";
      setErrorMsg(msg);
      showError(msg);
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => {
          rightResultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      }
    } finally {
      window.clearTimeout(timeoutId);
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
    setManagedPreviewUrl(preset.dataUrl, false);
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
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          }
        : {
            video: {
              facingMode: { ideal: nextFacing },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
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
        const primaryTrack = stream.getVideoTracks()[0];
        const trackSettings = primaryTrack?.getSettings?.();
        const trackCaps = primaryTrack?.getCapabilities?.() as
          | (MediaTrackCapabilities & { torch?: boolean })
          | undefined;
        setTorchSupported(Boolean(trackCaps?.torch));
        setTorchOn(false);
        setCapturedPreviewUrl(null);
        setCapturedCropSquare(false);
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

    const maxDim = 1280;
    const origW = video.videoWidth;
    const origH = video.videoHeight;
    const scale = Math.max(origW, origH) > maxDim ? maxDim / Math.max(origW, origH) : 1;
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, targetW, targetH);
    setCapturedCropSquare(false);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const frameUrl = URL.createObjectURL(blob);
          setManagedCapturedUrl(frameUrl, true);
        } else {
          setManagedCapturedUrl(canvas.toDataURL("image/jpeg", 0.82), false);
        }
      },
      "image/jpeg",
      0.82
    );
  };

  const handleRetakePhoto = () => {
    setManagedCapturedUrl(null);
    setCapturedCropSquare(false);
  };

  const handleConfirmCapturedPhoto = () => {
    if (!capturedPreviewUrl) return;
    const initialSourceUrl = capturedPreviewUrl;
    const isInitialBlob = initialSourceUrl.startsWith("blob:");

    const processAndRunDiagnosis = async (
      sourceUrl: string,
      ownsBlobUrl: boolean
    ) => {
      if (ownsBlobUrl && capturedObjectUrlRef.current === sourceUrl) {
        capturedObjectUrlRef.current = null;
      }
      closeCameraModal();
      setErrorMsg(null);
      setInspectedScan(null);
      setSelectedSampleId(undefined);
      setFileBadge("leaf-capture.jpg");
      setManagedPreviewUrl(sourceUrl, ownsBlobUrl);

      const [qReport, prepared] = await Promise.all([
        analyzeLeafImageQuality(sourceUrl),
        prepareLeafPreviewBlob(sourceUrl),
      ]);
      setQualityReport(qReport);
      setClarityStatus(qReport.clarityStatus);
      let readyUrl = sourceUrl;
      if (prepared?.previewBlob) {
        readyUrl = URL.createObjectURL(prepared.previewBlob);
        setManagedPreviewUrl(readyUrl, true);
        setCompressedSizeLabel(formatBytesCompact(prepared.compressedBytes));
      }
      void runDiagnosis(readyUrl);
    };

    if (!capturedCropSquare) {
      void processAndRunDiagnosis(initialSourceUrl, isInitialBlob);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height, 1280);
      const srcSide = Math.min(img.width, img.height);
      const sx = Math.max(0, Math.floor((img.width - srcSide) / 2));
      const sy = Math.max(0, Math.floor((img.height - srcSide) / 2));
      const canvas = document.createElement("canvas");
      canvas.width = side;
      canvas.height = side;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        void processAndRunDiagnosis(initialSourceUrl, isInitialBlob);
        return;
      }
      ctx.drawImage(img, sx, sy, srcSide, srcSide, 0, 0, side, side);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            void processAndRunDiagnosis(URL.createObjectURL(blob), true);
          } else {
            void processAndRunDiagnosis(
              canvas.toDataURL("image/jpeg", 0.82),
              false
            );
          }
        },
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => void processAndRunDiagnosis(initialSourceUrl, isInitialBlob);
    img.src = initialSourceUrl;
  };

  const handleToggleTorch = async () => {
    const track = cameraStreamRef.current?.getVideoTracks()?.[0];
    if (!track) return;
    const nextTorch = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextTorch }],
      } as unknown as MediaTrackConstraints);
      setTorchOn(nextTorch);
    } catch {
      setTorchSupported(false);
      setTorchOn(false);
    }
  };

  const handleOpenGalleryFromCamera = () => {
    closeCameraModal();
    window.setTimeout(() => {
      fileInputRef.current?.click();
    }, 60);
  };

  const handleSwitchCamera = () => {
    if (videoDevices.length <= 1) return;
    setManagedCapturedUrl(null);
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
    setManagedPreviewUrl(null);
    setFileBadge(null);
    setSelectedSampleId(undefined);
    setClarityStatus(null);
    setQualityReport(null);
    setCompressedSizeLabel(null);
    setReport(null);
    setInspectedScan(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (nativeCameraInputRef.current) {
      nativeCameraInputRef.current.value = "";
    }
  };

  const handleOpenCameraAction = () => {
    if (
      typeof window === "undefined" ||
      !window.isSecureContext ||
      !navigator.mediaDevices?.getUserMedia ||
      cameraStatus === "unavailable" ||
      cameraStatus === "denied"
    ) {
      nativeCameraInputRef.current?.click();
      return;
    }
    void openCameraModal();
  };

  const farmTrend = useMemo(
    () => computeFarmDiseaseTrend(savedScans, report, 30),
    [savedScans, report]
  );

  const handleTryAnotherPhoto = () => {
    setReport(null);
    setInspectedScan(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current?.click();
  };

  const handleSelectSavedScan = (scan: DiagnosisReport) => {
    setManagedPreviewUrl(scan.imageDataUrl || scan.thumbnailUrl || null, false);
    setFileBadge(scan.cropName || null);
    setSelectedSampleId(undefined);
    setClarityStatus(
      (scan.clarityStatus as ClarityStatus | undefined) ?? null
    );
    setErrorMsg(null);
    setReport(scan);
    setInspectedScan(scan);
  };

  const buildShareText = (scan: DiagnosisReport) => {
    const title = scan.title || `${scan.cropName} — ${scan.diseaseName}`;
    const org = scan.organicTreatment?.join("\n• ") || "";
    const chem = scan.chemicalTreatment?.steps?.join("\n• ") || "";
    const prev = scan.preventionSteps?.join("\n• ") || "";
    return [
      `🌿 SmartAgri AI — ${title}`,
      `${t.scanner.severity}: ${scan.isHealthy ? t.scanner.healthStatusHealthy : scan.severity} (${Math.round(scan.confidence)}%)`,
      scan.summary ? `\n${scan.summary}` : "",
      org ? `\n${t.scanner.organicTab}:\n• ${org}` : "",
      chem ? `\n${t.scanner.chemicalTab}:\n• ${chem}` : "",
      scan.chemicalTreatment?.caution
        ? `\n${t.scanner.dosageCaution}: ${scan.chemicalTreatment.caution}`
        : "",
      prev ? `\n${t.scanner.tabPrevention}:\n• ${prev}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleDownloadScanReport = (scan: DiagnosisReport) => {
    try {
      const content = [
        "==================================================",
        "SmartAgri AI — Leaf Disease Diagnostic Report",
        "==================================================",
        `Date: ${new Date(scan.updatedAt || scan.timestamp).toLocaleString()}`,
        `Crop: ${scan.cropName}`,
        `Diagnosis: ${scan.diseaseName}`,
        "",
        buildShareText(scan),
        "",
        "==================================================",
      ].join("\n");
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeName = (scan.cropName || "leaf-scan")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      a.href = url;
      a.download = `smartagri-${safeName || "report"}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(t.scanner.reportDownloadedToast, "success");
    } catch {
      showError(t.scanner.copyFailedToast);
    }
  };

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleNativeShareScan = async (scan: DiagnosisReport) => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: scan.title || `${scan.cropName} — ${scan.diseaseName}`,
        text: buildShareText(scan),
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleCopyShareSummary = async (scan: DiagnosisReport) => {
    try {
      await navigator.clipboard.writeText(buildShareText(scan));
      setCopiedShare(true);
      showToast(t.scanner.copiedToast, "success");
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      showError(t.scanner.copyFailedToast);
    }
  };

  return (
    <div className="space-y-4">
      <BackButton />

      <div className="flex items-start gap-4">
        <ScanHistoryRail
          scans={savedScans}
          activeScanId={report?.id ?? null}
          loading={scansLoading}
          language={language}
          t={t}
          sidebarOpen={sidebarOpen}
          mobileOpen={mobileRailOpen}
          onCloseMobile={() => setMobileRailOpen(false)}
          onToggleDesktop={() => setSidebarOpen((prev) => !prev)}
          onNewScan={handleRemoveImage}
          onSelectScan={handleSelectSavedScan}
          onTogglePin={togglePinScan}
          onRenameScan={renameScan}
          onAskCopilotScan={askFollowUpInChat}
          onDownloadReport={handleDownloadScanReport}
          onShareScan={(scan) => {
            setCopiedShare(false);
            setShareScanTarget(scan);
          }}
          onDeleteScan={(id) => {
            if (report?.id === id) {
              handleRemoveImage();
            }
            void deleteScan(id);
          }}
          onClearAll={() => {
            handleRemoveImage();
            void clearAllScans();
          }}
        />

        {/* Main Studio Workspace */}
        <section
          ref={reportSectionRef}
          className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/95 shadow-lg dark:border-white/[0.12] dark:bg-[#111820]/95"
        >
          {/* Minimal Studio Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/80 px-4 py-3 dark:border-white/[0.1] sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileRailOpen(true)}
                aria-label={t.scanner.showScanSidebar}
                title={t.scanner.showScanSidebar}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/12 dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>

              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label={t.scanner.showScanSidebar}
                  title={t.scanner.showScanSidebar}
                  className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/12 dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-slate-800 lg:inline-flex"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-base font-extrabold text-[#064E3B] dark:text-emerald-300 sm:text-lg">
                    {t.scanner.title}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${
                      storageSyncStatus === "synced"
                        ? "bg-emerald-500/12 text-emerald-800 ring-emerald-500/25 dark:text-emerald-300"
                        : storageSyncStatus === "syncing"
                          ? "bg-amber-500/12 text-amber-800 ring-amber-500/25 dark:text-amber-300"
                          : "bg-slate-100 text-slate-700 ring-slate-300/70 dark:bg-[#1A2430] dark:text-slate-300 dark:ring-white/15"
                    }`}
                  >
                    {storageSyncStatus === "synced" ? (
                      <Cloud className="h-3 w-3 text-emerald-500" />
                    ) : storageSyncStatus === "syncing" ? (
                      <Loader2 className="h-3 w-3 animate-spin text-amber-500" />
                    ) : (
                      <HardDrive className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                    )}
                    <span>
                      {storageSyncStatus === "synced"
                        ? t.history.syncCloudLocal
                        : storageSyncStatus === "syncing"
                          ? t.history.syncSyncing
                          : t.history.syncLocalOnly}
                    </span>
                  </span>
                </div>
                <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                  {t.scanner.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {report && !analyzing && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:brightness-110 active:scale-[0.97]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.scanner.newScanBtn}</span>
                </button>
              )}

              <button
                type="button"
                disabled={scansLoading}
                onClick={() => void refreshScans(true)}
                aria-label={t.common.refresh}
                title={t.common.refresh}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/12 dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${scansLoading ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">{t.common.refresh}</span>
              </button>
            </div>
          </div>

          <div className="relative flex-1 space-y-5 overflow-hidden p-4 sm:p-5">
            {scansError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-3.5 py-2.5 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200"
              >
                <span className="flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  {scansError}
                </span>
                <button
                  type="button"
                  onClick={() => void refreshScans(true)}
                  className="rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white dark:bg-emerald-600"
                >
                  {t.common.retry}
                </button>
              </div>
            )}

            {savedScans.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-950/10 bg-emerald-50/65 px-3.5 py-2.5 dark:border-white/[0.1] dark:bg-[#182633]/80">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      farmTrend.trendDirection === "recurring"
                        ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                        : farmTrend.trendDirection === "improving"
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-teal-500/15 text-teal-700 dark:text-teal-300"
                    }`}
                  >
                    {farmTrend.trendDirection === "improving" ? (
                      <TrendingDown className="h-4 w-4" />
                    ) : (
                      <Activity className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t.scanner.fieldTrendTitle}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          farmTrend.trendDirection === "recurring"
                            ? "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                            : farmTrend.trendDirection === "improving"
                              ? "bg-emerald-500/20 text-[#064E3B] dark:text-emerald-200"
                              : "bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {farmTrend.trendDirection === "improving"
                          ? t.scanner.trendImproving
                          : farmTrend.trendDirection === "recurring"
                            ? t.scanner.trendRecurring
                            : t.scanner.trendStable}
                      </span>
                    </div>
                    <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                      {farmTrend.topDisease
                        ? t("scanner.fieldTrendRecurring", {
                            disease: farmTrend.topDisease,
                            count: farmTrend.recurringCount,
                          })
                        : t.scanner.fieldTrendClear}
                    </p>
                  </div>
                </div>

                {farmTrend.latestScan && farmTrend.previousComparableScan && (
                  <button
                    type="button"
                    onClick={() => setCompareModalOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-600/25 bg-white px-3 py-1.5 text-[11px] font-extrabold text-[#064E3B] shadow-xs transition-colors hover:bg-emerald-50 dark:border-white/15 dark:bg-[#111820] dark:text-emerald-300"
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    <span>{t.scanner.compareBeforeAfter}</span>
                  </button>
                )}
              </div>
            )}

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
                {/* Left / Top Column: Capture & Upload Studio + Crop/Part Hints + Sample Leaves */}
                <div className="min-w-0 space-y-4 lg:col-span-5">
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
                    className={`rounded-3xl border-2 border-dashed p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6),0_10px_28px_-10px_rgba(15,45,35,0.08)] transition-[transform,colors,border-color] duration-200 ease-out ${
                      isDragging
                        ? "scale-[1.01] border-[#10B981] bg-emerald-50/90 shadow-md dark:bg-emerald-950/60"
                        : "border-emerald-900/20 bg-slate-50/75 dark:border-white/[0.14] dark:bg-[#1A2430]/75"
                    }`}
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300">
                        <Sparkles className="h-3 w-3 text-[#10B981]" />
                        {t.scanner.dropzoneBadge}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {previewUrl && compressedSizeLabel && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] ring-1 ring-emerald-500/25 dark:text-emerald-300">
                            <FileImage className="h-3 w-3 text-[#10B981]" />
                            {t("scanner.readySizeBadge", { size: compressedSizeLabel })}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Interactive Tappable Leaf Dropzone / Compact Preview Frame */}
                    <div
                      onClick={() => {
                        if (!previewUrl && !analyzing) {
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-[#FAFBF7] dark:border-emerald-400/15 dark:bg-[#0D1512] ${
                        !previewUrl ? "cursor-pointer transition-colors hover:bg-emerald-50/60 dark:hover:bg-emerald-950/35" : ""
                      }`}
                    >
                      {previewUrl ? (
                        <>
                          <img
                            src={previewUrl}
                            alt="Selected crop leaf preview"
                            className="h-48 w-full object-contain sm:h-56"
                          />
                          {!analyzing && fileBadge && (
                            <span className="absolute bottom-2.5 left-2.5 inline-flex max-w-[65%] items-center gap-1.5 truncate rounded-full border border-emerald-900/15 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-sm dark:border-emerald-400/20 dark:bg-slate-900/90 dark:text-slate-200">
                              <FileImage className="h-3 w-3 shrink-0 text-[#10B981]" />
                              <span className="truncate">{fileBadge}</span>
                            </span>
                          )}
                          {!analyzing && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveImage();
                              }}
                              aria-label={t.scanner.removeImage}
                              title={t.scanner.removeImage}
                              className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200 dark:hover:border-red-800 dark:hover:bg-red-950/70 dark:hover:text-red-300"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="flex h-48 flex-col items-center justify-center p-4 text-center sm:h-56">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100/70 text-[#064E3B] ring-1 ring-emerald-200/80 dark:from-emerald-950/80 dark:to-teal-950/50 dark:text-emerald-300 dark:ring-emerald-800/70">
                            <ImagePlus className="h-6 w-6 text-[#10B981]" />
                          </div>
                          <p className="mt-2.5 text-sm font-bold text-slate-800 dark:text-slate-100">
                            {t.scanner.noImagePlaceholder}
                          </p>
                          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                            {t.scanner.uploadSubtitle}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Client-Side DSA 3-Chip Photo Quality Badge */}
                    {previewUrl && qualityReport && (
                      <div className="mt-2.5 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
                              qualityReport.isSharp
                                ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/25 dark:text-emerald-300"
                                : "bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300"
                            }`}
                          >
                            {qualityReport.isSharp ? (
                              <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                            ) : (
                              <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" />
                            )}
                            <span>
                              {qualityReport.isSharp
                                ? `${t.scanner.qualitySharpOk} ✓`
                                : t.scanner.qualitySharpBlur}
                            </span>
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
                              qualityReport.isGoodLighting
                                ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/25 dark:text-emerald-300"
                                : "bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300"
                            }`}
                          >
                            {qualityReport.isGoodLighting ? (
                              <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-500" />
                            ) : (
                              <SunDim className="h-3 w-3 shrink-0 text-amber-500" />
                            )}
                            <span>
                              {qualityReport.isGoodLighting
                                ? `${t.scanner.qualityLightOk} ✓`
                                : t.scanner.qualityLightWarn}
                            </span>
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
                              qualityReport.leafDetected
                                ? "bg-emerald-500/15 text-[#064E3B] ring-emerald-500/25 dark:text-emerald-300"
                                : "bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300"
                            }`}
                          >
                            {qualityReport.leafDetected ? (
                              <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                            ) : (
                              <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" />
                            )}
                            <span>
                              {qualityReport.leafDetected
                                ? `${t.scanner.qualityLeafOk} ✓`
                                : t.scanner.lowFoliageWarn}
                            </span>
                          </span>
                        </div>

                        {!qualityReport.leafDetected && (
                          <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                            {t.scanner.lowFoliageHint}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Prominent Above-the-Fold Single-Tap Camera / Gallery Controls */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/heic,image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                        e.target.value = "";
                      }}
                    />
                    <input
                      ref={nativeCameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                        e.target.value = "";
                      }}
                    />

                    {!previewUrl ? (
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={cameraOpening || analyzing}
                          onClick={handleOpenCameraAction}
                          className={`${LIQUID_GLASS_PILL} w-full text-amber-800 dark:text-amber-300`}
                        >
                          {cameraOpening ? (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#D97706] dark:text-amber-300" />
                          ) : (
                            <Camera className="h-4 w-4 shrink-0 text-[#D97706] dark:text-amber-300" />
                          )}
                          <span className="min-w-0 truncate">
                            {cameraOpening
                              ? t.scanner.cameraOpeningBtn
                              : t.scanner.cameraShortBtn}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={analyzing}
                          onClick={() => fileInputRef.current?.click()}
                          className={`${LIQUID_GLASS_PILL} w-full`}
                        >
                          <ImagePlus className="h-4 w-4 shrink-0 text-[#10B981]" />
                          <span className="min-w-0 truncate">
                            {t.scanner.galleryShortBtn}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={analyzing || cameraOpening}
                          onClick={handleOpenCameraAction}
                          className={`${LIQUID_GLASS_PILL} w-full`}
                        >
                          <RotateCcw className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span className="min-w-0 truncate">
                            {t.scanner.cameraRetakeBtn}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={analyzing}
                          onClick={() => fileInputRef.current?.click()}
                          className={`${LIQUID_GLASS_PILL} w-full`}
                        >
                          <ImagePlus className="h-4 w-4 shrink-0 text-[#10B981]" />
                          <span className="min-w-0 truncate">
                            {t.scanner.changePhotoBtn}
                          </span>
                        </button>
                      </div>
                    )}

                    {errorMsg && (
                      <div
                        role="alert"
                        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200 dark:bg-red-950/70 dark:text-red-200 dark:ring-red-800"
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
                            className="inline-flex min-h-[36px] min-w-0 items-center gap-1.5 overflow-hidden rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d] disabled:opacity-50"
                          >
                            <RefreshCw className="h-3 w-3 shrink-0" />
                            <span className="min-w-0 truncate">{t.common.retry}</span>
                          </button>
                        )}
                      </div>
                    )}

                    <div className="mt-2.5">
                      <button
                        ref={diagnoseBtnRef}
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
                        <span className="min-w-0 truncate">
                          {analyzing
                            ? t.scanner.analyzing
                            : t.scanner.runAiDiagnosisArrow}
                        </span>
                      </button>
                    </div>

                    {/* Interactive Crop Hint & Affected Part Quick Chips (Flex-Wrap, Zero Clipping) */}
                    <div className="mt-3.5 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-[#182633]">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {t.scanner.cropHintLabel}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {CROP_HINT_IDS.map((cid) => {
                            const active = cropHint === cid;
                            const label =
                              cid === "auto"
                                ? t.scanner.hintAuto
                                : cid === "brinjal"
                                  ? t.scanner.hintBrinjal
                                  : t.cropStage[`crop_${cid}`];
                            return (
                              <button
                                key={cid}
                                type="button"
                                onClick={() => setCropHint(cid)}
                                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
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
                        <div className="flex flex-wrap items-center gap-1.5">
                          {AFFECTED_PART_IDS.map((pid) => {
                            const active = affectedPart === pid;
                            const label =
                              pid === "leaf"
                                ? t.scanner.partLeaf
                                : pid === "stem"
                                  ? t.scanner.partStem
                                  : pid === "fruit"
                                    ? t.scanner.partFruit
                                    : t.scanner.partRoot;
                            return (
                              <button
                                key={pid}
                                type="button"
                                onClick={() => setAffectedPart(pid)}
                                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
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

                    {cameraReason === "busy" && (
                      <div
                        role="status"
                        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50/90 px-3 py-2 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:ring-amber-800"
                      >
                        <span className="flex items-center gap-1.5">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.scanner.cameraBusyNotice}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCameraReason("none");
                            void openCameraModal();
                          }}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-[#043b2d] dark:bg-emerald-600"
                        >
                          <RefreshCw className="h-3 w-3" />
                          {t.common.retry}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Sample Leaf Inputs */}
                  <div className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/[0.12] dark:bg-[#1A2430]">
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
                            className={`flex items-center gap-3 rounded-xl p-2.5 text-left ring-1 transition-[transform,colors] duration-200 ${
                              isSelected
                                ? "bg-emerald-50/90 ring-[#064E3B] shadow-xs dark:bg-emerald-950/60 dark:ring-emerald-500"
                                : "bg-white/90 ring-emerald-900/10 hover:bg-white hover:ring-[#10B981] dark:bg-[#111820] dark:ring-white/[0.12] dark:hover:bg-[#192822]"
                            }`}
                          >
                            <img
                              src={preset.dataUrl}
                              alt={localizedSample.label}
                              className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                {localizedSample.label}
                              </p>
                              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {localizedSample.hint}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right / Below Column: Contained Loader, Error Card, or Live AI Diagnosis Report */}
                <div
                  ref={rightResultsRef}
                  className={`relative min-w-0 scroll-mt-20 overflow-hidden rounded-3xl lg:col-span-7 ${
                    analyzing ? "min-h-[280px]" : ""
                  }`}
                >
                  {analyzing && (
                    <AgriRippleLoader
                      variant="contained"
                      caption={scanSteps[scanStepIndex]}
                    />
                  )}

                  {errorMsg && !analyzing ? (
                    <div
                      role="alert"
                      className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-3xl border border-rose-300/80 bg-rose-50/90 p-6 text-center dark:border-rose-500/30 dark:bg-rose-950/40"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300">
                        <AlertCircle className="h-6 w-6" />
                      </div>
                      <h2 className="mt-3 text-base font-extrabold text-rose-950 dark:text-rose-100">
                        Diagnosis Error
                      </h2>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-rose-800 dark:text-rose-200 sm:text-sm">
                        {errorMsg}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                        {previewUrl && (
                          <button
                            type="button"
                            onClick={() => void runDiagnosis(previewUrl)}
                            className="inline-flex min-h-[42px] min-w-0 items-center gap-1.5 overflow-hidden rounded-full bg-[#064E3B] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                          >
                            <RefreshCw className="h-4 w-4 shrink-0" />
                            <span className="min-w-0 truncate">{t.common.retry}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleTryAnotherPhoto}
                          className="inline-flex min-h-[42px] min-w-0 items-center gap-1.5 overflow-hidden rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-900 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-[#111820] dark:text-rose-200"
                        >
                          <ImagePlus className="h-4 w-4 shrink-0" />
                          <span className="min-w-0 truncate">{t.scanner.tryAnotherPhoto}</span>
                        </button>
                      </div>
                    </div>
                  ) : report ? (
                    <DiagnosisReportCard
                      report={report}
                      onTryAnotherPhoto={handleTryAnotherPhoto}
                      onRetryAnalysis={() => void runDiagnosis(previewUrl)}
                      onResetScanner={handleRemoveImage}
                      onTranslated={(translated) => {
                        setReport(translated);
                        setInspectedScan(translated);
                      }}
                    />
                  ) : (
                    <div className="relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-emerald-900/15 bg-slate-50/75 p-6 text-center dark:border-white/[0.14] dark:bg-[#1A2430]/75">
                      <LeafSproutFlourish className="absolute -bottom-3 -right-3 h-32 w-32 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/12 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-300">
                        <ScanLine className="h-7 w-7 text-[#10B981]" />
                      </div>
                      <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                        {t.scanner.emptyStateTitle}
                      </h2>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                        {t.scanner.emptyStateDesc}
                      </p>
                    </div>
                  )}
                </div>
              </div>
          </div>
        </section>
      </div>

      {/* Share Scan Portal Modal (Bottom Sheet on Mobile) */}
      {isClient &&
        shareScanTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.scanner.shareReport}
            onClick={() => setShareScanTarget(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-[28px] border border-slate-200/80 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl dark:border-white/15 dark:bg-[#111820] sm:rounded-3xl"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50">
                    <Share2 className="h-4 w-4 text-emerald-500" />
                    {t.scanner.shareReport}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {shareScanTarget.title ||
                      `${shareScanTarget.cropName} — ${shareScanTarget.diseaseName}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShareScanTarget(null)}
                  aria-label={t.scanner.cancelCameraBtn}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#1A2430] dark:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200/80 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-200">
                {buildShareText(shareScanTarget)}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void handleCopyShareSummary(shareScanTarget)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200 dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {copiedShare ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>
                    {copiedShare ? t.scanner.copiedPlan : t.scanner.copyPlan}
                  </span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    buildShareText(shareScanTarget)
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{t.scanner.shareWhatsApp}</span>
                </a>
              </div>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={() => void handleNativeShareScan(shareScanTarget)}
                  className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Globe className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <span>{t.chat.nativeShare}</span>
                </button>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Before & After Comparison Modal */}
      {isClient &&
        compareModalOpen &&
        farmTrend.latestScan &&
        farmTrend.previousComparableScan &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.scanner.compareBeforeAfter}
            onClick={() => setCompareModalOpen(false)}
            className="fixed inset-0 z-[95] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-glass-modal w-full max-w-2xl rounded-t-[28px] border border-slate-200/80 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl dark:border-white/15 dark:bg-[#111820] sm:rounded-3xl"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50">
                  <GitCompare className="h-4 w-4 text-emerald-500" />
                  <span>{t.scanner.compareBeforeAfter}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(false)}
                  aria-label={t.common.dismiss}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#1A2430] dark:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    label: t.scanner.previousScanLabel,
                    scan: farmTrend.previousComparableScan,
                    highlight: false,
                  },
                  {
                    label: t.scanner.currentScanLabel,
                    scan: farmTrend.latestScan,
                    highlight: true,
                  },
                ].map(({ label, scan, highlight }) => (
                  <div
                    key={scan.id}
                    className={`overflow-hidden rounded-2xl border p-3 ${
                      highlight
                        ? "border-emerald-500/45 bg-emerald-500/10 dark:bg-emerald-500/15"
                        : "border-slate-200/80 bg-slate-50 dark:border-white/[0.12] dark:bg-[#1A2430]"
                    }`}
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {label} •{" "}
                      {new Date(scan.timestamp).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    {scan.imageDataUrl || scan.thumbnailUrl ? (
                      <img
                        src={scan.thumbnailUrl || scan.imageDataUrl}
                        alt={scan.diseaseName}
                        className="mt-2 h-36 w-full rounded-xl object-cover"
                      />
                    ) : null}
                    <p className="mt-2.5 truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
                      {scan.cropName} — {scan.diseaseName}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {scan.isHealthy
                        ? t.scanner.healthStatusHealthy
                        : scan.severity}{" "}
                      • {scan.confidence}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      <CameraCaptureModal
        open={cameraModalOpen}
        videoRef={videoRef}
        canSwitchCamera={videoDevices.length > 1}
        switching={cameraSwitching}
        torchSupported={torchSupported}
        torchOn={torchOn}
        capturedPreviewUrl={capturedPreviewUrl}
        cropSquare={capturedCropSquare}
        title={t.scanner.cameraLiveTitle}
        reviewTitle={t.scanner.cameraReviewTitle}
        centerHint={t.scanner.cameraCenterHint}
        captureLabel={t.scanner.capturePhotoBtn}
        galleryLabel={t.scanner.cameraGalleryBtn}
        switchLabel={t.scanner.switchCameraBtn}
        torchLabel={t.scanner.cameraTorchToggle}
        retakeLabel={t.scanner.cameraRetakeBtn}
        usePhotoLabel={t.scanner.analyzeLeafNowBtn}
        squareCropLabel={t.scanner.cameraSquareCropBtn}
        fullFrameLabel={t.scanner.cameraFullFrameBtn}
        cancelLabel={t.scanner.cancelCameraBtn}
        onCapture={handleCapturePhoto}
        onRetake={handleRetakePhoto}
        onConfirmPhoto={handleConfirmCapturedPhoto}
        onToggleCropSquare={() => setCapturedCropSquare((v) => !v)}
        onOpenGallery={handleOpenGalleryFromCamera}
        onToggleTorch={() => void handleToggleTorch()}
        onSwitchCamera={handleSwitchCamera}
        onClose={closeCameraModal}
      />
    </div>
  );
}

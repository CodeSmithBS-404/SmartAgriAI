"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  Camera,
  Check,
  Cloud,
  Copy,
  FileImage,
  Globe,
  HardDrive,
  ImagePlus,
  Loader2,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  ScanLine,
  Share2,
  ShieldCheck,
  Sparkles,
  SunDim,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { BackButton } from "@/components/common/BackButton";
import { LeafSproutFlourish } from "@/components/common/BotanicalAccents";
import { useApp } from "@/context/AppContext";
import { prepareLeafImages } from "@/lib/imagePrep";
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
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white/25 dark:bg-slate-900/45 px-5 py-3 text-xs font-bold text-[#064E3B] dark:text-emerald-200 backdrop-blur-md border border-white/40 dark:border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/30 dark:ring-white/10 hover:bg-white/45 dark:hover:bg-slate-900/65 active:scale-[0.97] transition-[background-color,border-color,transform] sm:text-sm";

const LIQUID_GLASS_DANGER_PILL =
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white/25 dark:bg-slate-900/45 px-5 py-3 text-xs font-bold text-[#DC2626] dark:text-red-300 backdrop-blur-md border border-white/40 dark:border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/30 dark:ring-white/10 hover:bg-red-500/15 dark:hover:bg-red-950/50 active:scale-[0.97] transition-[background-color,border-color,transform] disabled:opacity-50 disabled:cursor-not-allowed sm:text-sm";

const LIQUID_GLASS_PRIMARY_CTA =
  "inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-emerald-500/85 hover:bg-emerald-500 px-5 py-3 text-sm font-bold text-white backdrop-blur-md border border-emerald-300/40 shadow-[0_8px_24px_rgba(16,185,129,0.28)] ring-1 ring-inset ring-white/25 active:scale-[0.97] transition-[background-color,border-color,transform] disabled:scale-100 disabled:bg-slate-300/60 dark:disabled:bg-slate-800/60 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:border-white/30 dark:disabled:border-white/10 disabled:shadow-none disabled:cursor-not-allowed";

export function LeafScannerView() {
  const {
    t,
    language,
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const reportSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (startNewScanSignal === 0) return;
    const timer = window.setTimeout(() => {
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
    }, 0);
    return () => window.clearTimeout(timer);
  }, [startNewScanSignal, setInspectedScan]);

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
    setCapturedPreviewUrl(null);
    setCapturedCropSquare(false);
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
      const prepared = await prepareLeafImages(targetUrl);
      if (!prepared || !prepared.analysisBase64) {
        throw new Error(t.scanner.compressError);
      }

      // Check final compressed payload size cleanly before sending
      const approxBytes = Math.ceil(prepared.analysisBase64.length * 0.75);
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
          imageDataUrl: prepared.analysisDataUrl,
          thumbnailDataUrl: prepared.thumbnailDataUrl,
          rasterBase64: prepared.analysisBase64,
          clarityStatus: clarityStatus || undefined,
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
        throw new Error("Received an unreadable response from the server. Please retry.");
      }

      if (!res.ok || !data) {
        throw new Error(data?.error || "Leaf diagnosis request failed.");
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
          reportSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      }

      if (finalReport.isPlant) {
        // Immediately mirror into AppContext & IndexedDB so Scan History updates reliably
        recordCompletedScan(finalReport);

        if (finalReport.savedToHistory || data.savedToCloud) {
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
                reason: data.cloudError || data.saveError || "cloud_sync_pending",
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

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frameUrl = canvas.toDataURL("image/jpeg", 0.92);
    setCapturedCropSquare(false);
    setCapturedPreviewUrl(frameUrl);
  };

  const handleRetakePhoto = () => {
    setCapturedPreviewUrl(null);
    setCapturedCropSquare(false);
  };

  const handleConfirmCapturedPhoto = () => {
    if (!capturedPreviewUrl) return;

    const finalizeFile = (file: File) => {
      handleFile(file);
      closeCameraModal();
    };

    if (!capturedCropSquare) {
      fetch(capturedPreviewUrl)
        .then((r) => r.blob())
        .then((blob) => {
          finalizeFile(
            new File([blob], "leaf-capture.jpg", { type: "image/jpeg" })
          );
        })
        .catch(() => {
          closeCameraModal();
        });
      return;
    }

    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const sx = Math.max(0, Math.floor((img.width - side) / 2));
      const sy = Math.max(0, Math.floor((img.height - side) / 2));
      const canvas = document.createElement("canvas");
      canvas.width = side;
      canvas.height = side;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        closeCameraModal();
        return;
      }
      ctx.drawImage(img, sx, sy, side, side, 0, 0, side, side);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            closeCameraModal();
            return;
          }
          finalizeFile(
            new File([blob], "leaf-capture.jpg", { type: "image/jpeg" })
          );
        },
        "image/jpeg",
        0.92
      );
    };
    img.onerror = () => closeCameraModal();
    img.src = capturedPreviewUrl;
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
    setCapturedPreviewUrl(null);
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
    setInspectedScan(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current?.click();
  };

  const handleSelectSavedScan = (scan: DiagnosisReport) => {
    setPreviewUrl(scan.imageDataUrl || scan.thumbnailUrl || null);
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

      <div className="flex min-h-[620px] items-stretch gap-4">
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
          className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/92 shadow-lg dark:border-white/[0.12] dark:bg-[#111820]/95 md:bg-white/88 md:backdrop-blur-xl"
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
            {analyzing && (
              <AgriRippleLoader
                variant="contained"
                caption={scanSteps[scanStepIndex]}
              />
            )}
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

            {report && !analyzing ? (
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
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="min-w-0 xl:col-span-7">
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
                          className={`h-1.5 rounded-full transition-[background-color,opacity] duration-200 ${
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
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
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
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.97] ${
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
                </div>

                {/* Right Column inside Capture View: Ready State + Sample Presets */}
                <div className="min-w-0 space-y-4 xl:col-span-5">
                  <div className="relative overflow-hidden rounded-3xl border border-dashed border-emerald-900/15 bg-slate-50/75 p-5 text-center dark:border-white/[0.14] dark:bg-[#1A2430]/75">
                    <LeafSproutFlourish className="absolute -bottom-3 -right-3 h-28 w-28 text-emerald-700 opacity-10 dark:text-emerald-400 dark:opacity-10" />
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-300">
                      <ScanLine className="h-6 w-6 text-[#10B981]" />
                    </div>
                    <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-slate-50">
                      {t.scanner.emptyStateTitle}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {t.scanner.emptyStateDesc}
                    </p>
                  </div>

                  {/* Sample Leaf Inputs */}
                  <div className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/[0.12] dark:bg-[#1A2430]">
                    <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                      {t.scanner.sampleLeavesTitle}
                    </h2>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 xl:grid-cols-1">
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
              </div>
            )}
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
        usePhotoLabel={t.scanner.cameraUsePhotoBtn}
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

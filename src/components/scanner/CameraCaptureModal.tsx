"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Crop,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  X,
  Zap,
} from "lucide-react";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface CameraCaptureModalProps {
  open: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canSwitchCamera: boolean;
  switching: boolean;
  torchSupported: boolean;
  torchOn: boolean;
  capturedPreviewUrl: string | null;
  cropSquare: boolean;
  title: string;
  reviewTitle: string;
  centerHint: string;
  captureLabel: string;
  galleryLabel: string;
  switchLabel: string;
  torchLabel: string;
  retakeLabel: string;
  usePhotoLabel: string;
  squareCropLabel: string;
  fullFrameLabel: string;
  cancelLabel: string;
  onCapture: () => void;
  onRetake: () => void;
  onConfirmPhoto: () => void;
  onToggleCropSquare: () => void;
  onOpenGallery: () => void;
  onToggleTorch: () => void;
  onSwitchCamera: () => void;
  onClose: () => void;
}

export function CameraCaptureModal({
  open,
  videoRef,
  canSwitchCamera,
  switching,
  torchSupported,
  torchOn,
  capturedPreviewUrl,
  cropSquare,
  title,
  reviewTitle,
  centerHint,
  captureLabel,
  galleryLabel,
  switchLabel,
  torchLabel,
  retakeLabel,
  usePhotoLabel,
  squareCropLabel,
  fullFrameLabel,
  cancelLabel,
  onCapture,
  onRetake,
  onConfirmPhoto,
  onToggleCropSquare,
  onOpenGallery,
  onToggleTorch,
  onSwitchCamera,
  onClose,
}: CameraCaptureModalProps) {
  const isClient = useIsClient();
  const [confirming, setConfirming] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open || !isClient || typeof document === "undefined") return null;

  const isReviewMode = Boolean(capturedPreviewUrl);

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isReviewMode ? reviewTitle : title}
      className="fixed inset-0 z-[90] flex h-[100dvh] w-[100vw] flex-col overflow-hidden bg-black text-white select-none"
    >
      {/* Full-bleed Live Camera Video Stream OR Crisp Captured Frame Review */}
      {!isReviewMode ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={(e) => {
            if (e.currentTarget.videoWidth > 0 && e.currentTarget.videoHeight > 0) {
              setVideoReady(true);
            }
          }}
          onPlaying={(e) => {
            if (e.currentTarget.videoWidth > 0 && e.currentTarget.videoHeight > 0) {
              setVideoReady(true);
            }
          }}
          onEmptied={() => setVideoReady(false)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black px-4 pt-20 pb-4">
          <div
            className={`relative overflow-hidden rounded-2xl border border-white/25 bg-black shadow-2xl ${
              cropSquare
                ? "aspect-square w-full max-w-[min(86vw,54dvh)]"
                : "max-h-[64dvh] w-full max-w-3xl"
            }`}
          >
            <img
              src={capturedPreviewUrl || ""}
              alt={reviewTitle}
              className={
                cropSquare
                  ? "h-full w-full object-cover"
                  : "max-h-[64dvh] w-full object-contain"
              }
            />
          </div>
        </div>
      )}

      {/* Top Camera HUD Overlay */}
      <header
        className={`z-20 flex shrink-0 items-center justify-between gap-3 bg-gradient-to-b from-black/80 via-black/45 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 ${
          isReviewMode ? "absolute inset-x-0 top-0" : "relative"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`inline-flex h-2.5 w-2.5 shrink-0 rounded-full ${
              isReviewMode ? "bg-amber-400" : "animate-pulse bg-[#10B981]"
            }`}
          />
          <h2 className="truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
            {isReviewMode ? reviewTitle : title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isReviewMode && torchSupported && (
            <button
              type="button"
              onClick={onToggleTorch}
              aria-label={torchLabel}
              aria-pressed={torchOn}
              title={torchLabel}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-[transform,background-color,border-color,color] duration-200 active:scale-95 ${
                torchOn
                  ? "border-amber-300 bg-amber-400/90 text-slate-950"
                  : "border-white/25 bg-black/45 text-white hover:bg-black/65"
              }`}
            >
              <Zap className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setVideoReady(false);
              onClose();
            }}
            aria-label={cancelLabel}
            title={cancelLabel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-[transform,background-color] duration-200 hover:bg-black/65 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Center Leaf-Alignment Framing Reticle (Live View Only) */}
      {!isReviewMode && (
        <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-6">
          <div className="relative h-56 w-56 sm:h-72 sm:w-72">
            <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-2xl border-l-[3px] border-t-[3px] border-emerald-400" />
            <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-2xl border-r-[3px] border-t-[3px] border-emerald-400" />
            <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-[3px] border-l-[3px] border-emerald-400" />
            <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-2xl border-b-[3px] border-r-[3px] border-emerald-400" />
          </div>
          <span className="mt-4 rounded-full border border-white/20 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md">
            {centerHint}
          </span>
        </div>
      )}

      {/* Bottom Shutter Dock OR Review & Crop/Retake Controls */}
      {!isReviewMode ? (
        <footer className="relative z-20 shrink-0 bg-gradient-to-t from-black/88 via-black/55 to-transparent px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto grid max-w-md grid-cols-3 items-center">
            <div className="justify-self-start">
              <button
                type="button"
                onClick={onOpenGallery}
                aria-label={galleryLabel}
                title={galleryLabel}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-[transform,background-color] duration-200 hover:bg-white/25 active:scale-95"
              >
                <ImagePlus className="h-5 w-5" />
              </button>
            </div>

            <div className="justify-self-center">
              <button
                type="button"
                onClick={() => {
                  setVideoReady(false);
                  onCapture();
                }}
                disabled={switching || !videoReady}
                aria-label={captureLabel}
                title={captureLabel}
                className="flex h-[74px] w-[74px] items-center justify-center rounded-full border-[4px] border-white bg-white/15 p-1.5 shadow-[0_0_24px_rgba(0,0,0,0.45)] transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-40"
              >
                <span className="h-full w-full rounded-full bg-white" />
              </button>
            </div>

            <div className="justify-self-end">
              <button
                type="button"
                onClick={() => {
                  setVideoReady(false);
                  onSwitchCamera();
                }}
                disabled={switching || !canSwitchCamera}
                aria-label={switchLabel}
                title={switchLabel}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-[transform,background-color,opacity] duration-200 hover:bg-white/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <RefreshCw
                  className={`h-5 w-5 ${switching ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="relative z-20 shrink-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-lg flex-col gap-3">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onToggleCropSquare}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-md transition-[transform,background-color] duration-200 hover:bg-white/20 active:scale-95"
              >
                <Crop className="h-3.5 w-3.5 text-emerald-400" />
                <span>{cropSquare ? fullFrameLabel : squareCropLabel}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setVideoReady(false);
                  onRetake();
                }}
                disabled={confirming}
                className="inline-flex min-h-[48px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-white/30 bg-white/15 px-3 py-3 text-sm font-bold text-white backdrop-blur-md transition-[transform,background-color] duration-200 hover:bg-white/25 active:scale-[0.98] disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span className="min-w-0 truncate">{retakeLabel}</span>
              </button>

              <button
                type="button"
                disabled={confirming}
                onClick={() => {
                  setConfirming(true);
                  onConfirmPhoto();
                  window.setTimeout(() => setConfirming(false), 300);
                }}
                className="inline-flex min-h-[48px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-emerald-500 px-3 py-3 text-sm font-extrabold text-white shadow-lg transition-[transform,background-color] duration-200 hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60"
              >
                <Check className="h-4 w-4 shrink-0" />
                <span className="min-w-0 truncate">{usePhotoLabel}</span>
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );

  return createPortal(modalContent, document.body);
}

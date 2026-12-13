"use client";

import React from "react";
import { Camera, RefreshCw, X } from "lucide-react";

interface CameraCaptureModalProps {
  open: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canSwitchCamera: boolean;
  switching: boolean;
  title: string;
  hint: string;
  captureLabel: string;
  switchLabel: string;
  cancelLabel: string;
  onCapture: () => void;
  onSwitchCamera: () => void;
  onClose: () => void;
}

export function CameraCaptureModal({
  open,
  videoRef,
  canSwitchCamera,
  switching,
  title,
  hint,
  captureLabel,
  switchLabel,
  cancelLabel,
  onCapture,
  onSwitchCamera,
  onClose,
}: CameraCaptureModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-md md:items-center md:p-4"
    >
      <div className="animate-fade-slide-up w-full max-w-2xl overflow-hidden rounded-t-3xl border border-white/25 bg-white/15 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/20 backdrop-blur-xl md:rounded-3xl md:p-5">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/35 md:hidden" />
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-white sm:text-lg">
              <span className="inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-[#10B981]" />
              <span className="truncate">{title}</span>
            </h2>
            <p className="mt-0.5 text-xs text-emerald-100/85">{hint}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={cancelLabel}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-xl transition hover:bg-white/25 active:scale-[0.97]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="aspect-video max-h-[60dvh] w-full object-cover"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onCapture}
            disabled={switching}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-emerald-300/45 bg-emerald-500/90 px-5 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(16,185,129,0.35)] ring-1 ring-inset ring-white/25 backdrop-blur-xl transition-all hover:bg-emerald-500 active:scale-[0.97] disabled:opacity-60 sm:flex-initial"
          >
            <Camera className="h-4 w-4 shrink-0" />
            <span>{captureLabel}</span>
          </button>

          {canSwitchCamera && (
            <button
              type="button"
              onClick={onSwitchCamera}
              disabled={switching}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/20 px-5 py-3 text-xs font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)] ring-1 ring-inset ring-white/25 backdrop-blur-xl transition-all hover:bg-white/30 active:scale-[0.97] disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw
                className={`h-4 w-4 shrink-0 ${switching ? "animate-spin" : ""}`}
              />
              <span>{switchLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/30 bg-slate-900/50 px-5 py-3 text-xs font-bold text-slate-100 shadow-[0_8px_24px_rgba(0,0,0,0.2)] ring-1 ring-inset ring-white/15 backdrop-blur-xl transition-all hover:bg-slate-900/70 active:scale-[0.97] sm:text-sm"
          >
            <X className="h-4 w-4 shrink-0" />
            <span>{cancelLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

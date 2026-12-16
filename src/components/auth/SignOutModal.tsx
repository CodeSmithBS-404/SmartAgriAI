"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  Clock,
  Loader2,
  LogOut,
  MonitorSmartphone,
  ShieldCheck,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatSessionDuration } from "@/lib/session-activity";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function SignOutModal() {
  const isClient = useIsClient();
  const {
    t,
    authUser,
    displayName,
    sessionMeta,
    signOutModalOpen,
    closeSignOutModal,
    isSigningOut,
    signOut,
  } = useApp();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!signOutModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSigningOut) {
        closeSignOutModal();
      }
    };
    window.addEventListener("keydown", handleEsc);
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      window.removeEventListener("keydown", handleEsc);
      window.clearInterval(id);
    };
  }, [closeSignOutModal, isSigningOut, signOutModalOpen]);

  if (!isClient || !signOutModalOpen || !authUser) {
    return null;
  }

  const activeDuration = sessionMeta
    ? formatSessionDuration(nowMs - sessionMeta.loginAt)
    : "<1m";
  const lastActiveStr = sessionMeta
    ? new Date(sessionMeta.lastActivityAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-modal-title"
      onClick={() => {
        if (!isSigningOut) closeSignOutModal();
      }}
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-glass-modal w-full max-w-md rounded-t-[28px] border border-emerald-950/15 bg-white/95 p-6 text-slate-900 shadow-2xl dark:border-white/[0.15] dark:bg-[#111C26]/95 dark:text-slate-50 sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="signout-modal-title"
                className="text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg"
              >
                {t.auth.signOutModalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {t.auth.signOutModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={closeSignOutModal}
            aria-label={t.common.dismiss}
            className="rounded-full p-1.5 text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3.5 text-xs dark:border-white/[0.12] dark:bg-[#182633]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-extrabold text-slate-900 dark:text-slate-50">
              {displayName}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-[#064E3B] dark:text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              {t.history.sessionStatusActive}
            </span>
          </div>
          <p className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {authUser.email}
          </p>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-2 text-[11px] font-semibold text-slate-600 dark:border-white/[0.08] dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {t("auth.activeForLabel", { duration: activeDuration })}
            </span>
            <span className="inline-flex items-center justify-end gap-1.5 text-right">
              <span>
                {t.auth.lastActivityLabel}: {lastActiveStr}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isSigningOut}
              onClick={closeSignOutModal}
              className="inline-flex min-h-[44px] min-w-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-white/[0.14] dark:bg-[#182633] dark:text-slate-200 dark:hover:bg-white/[0.08] sm:text-sm"
            >
              <span className="min-w-0 truncate">{t.cropStage.cancelBtn}</span>
            </button>
            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => void signOut("local")}
              className="inline-flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-2xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-60 sm:text-sm"
            >
              {isSigningOut ? (
                <>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span className="min-w-0 truncate">{t.auth.signingOutLabel}</span>
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 truncate">{t.auth.signOutConfirmBtn}</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => void signOut("global")}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-500/15 disabled:opacity-50 dark:text-rose-300"
          >
            <MonitorSmartphone className="h-3.5 w-3.5" />
            <span>{t.auth.signOutAllDevicesBtn}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

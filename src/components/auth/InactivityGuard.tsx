"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Clock, LogOut, ShieldAlert } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { INACTIVITY_WARNING_MS, isPublicAuthPath } from "@/lib/auth-constants";
import { getSessionLimits } from "@/lib/session-activity";

const ACTIVITY_THROTTLE_MS = 60 * 1000; // Persist activity max once per 60s
const CHECK_INTERVAL_MS = 15 * 1000;

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function InactivityGuard() {
  const isClient = useIsClient();
  const pathname = usePathname();
  const {
    t,
    authUser,
    authLoading,
    sessionMeta,
    signOut,
    recordUserActivity,
    lastActivityAtRef,
  } = useApp();

  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);

  const warningActiveRef = useRef<boolean>(false);
  const loggedOutRef = useRef<boolean>(false);
  const authUserRef = useRef(authUser);
  const pathnameRef = useRef(pathname);
  const sessionMetaRef = useRef(sessionMeta);

  useEffect(() => {
    authUserRef.current = authUser;
    pathnameRef.current = pathname;
    sessionMetaRef.current = sessionMeta;
  }, [authUser, pathname, sessionMeta]);

  const shouldGuard =
    !authLoading && Boolean(authUser) && !isPublicAuthPath(pathname);

  const resetActivityTimer = useCallback(() => {
    recordUserActivity(true);
    warningActiveRef.current = false;
    loggedOutRef.current = false;
    setShowWarning(false);
    setSecondsLeft(Math.ceil(INACTIVITY_WARNING_MS / 1000));
  }, [recordUserActivity]);

  useEffect(() => {
    if (!shouldGuard) {
      warningActiveRef.current = false;
      loggedOutRef.current = false;
      void Promise.resolve().then(() => setShowWarning(false));
      return;
    }

    recordUserActivity(false);
    warningActiveRef.current = false;
    loggedOutRef.current = false;

    const handleUserActivity = () => {
      if (warningActiveRef.current || loggedOutRef.current) return;
      const now = Date.now();
      if (now - lastActivityAtRef.current >= ACTIVITY_THROTTLE_MS) {
        recordUserActivity(false);
      } else {
        lastActivityAtRef.current = now;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        handleUserActivity();
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
    ];

    for (const evt of activityEvents) {
      window.addEventListener(evt, handleUserActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const intervalId = window.setInterval(() => {
      if (
        loggedOutRef.current ||
        !authUserRef.current ||
        isPublicAuthPath(pathnameRef.current)
      ) {
        return;
      }

      const meta = sessionMetaRef.current;
      const { idleLimitMs, maxAgeMs } = getSessionLimits(
        meta?.rememberMe ?? true
      );
      const now = Date.now();
      const idleElapsed = now - lastActivityAtRef.current;
      const ageElapsed = meta ? now - meta.loginAt : 0;

      const remainingIdleMs = idleLimitMs - idleElapsed;
      const remainingAgeMs = maxAgeMs - ageElapsed;
      const remainingMs = Math.min(remainingIdleMs, remainingAgeMs);

      if (remainingMs <= 0) {
        loggedOutRef.current = true;
        warningActiveRef.current = false;
        setShowWarning(false);
        void signOut("session_expired");
        return;
      }

      if (remainingMs <= INACTIVITY_WARNING_MS) {
        warningActiveRef.current = true;
        setSecondsLeft(Math.max(1, Math.ceil(remainingMs / 1000)));
        setShowWarning(true);
      } else if (warningActiveRef.current) {
        warningActiveRef.current = false;
        setShowWarning(false);
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      for (const evt of activityEvents) {
        window.removeEventListener(evt, handleUserActivity);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [lastActivityAtRef, recordUserActivity, shouldGuard, signOut]);

  if (!isClient || !shouldGuard || !showWarning) {
    return null;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inactivity-warning-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
    >
      <div className="animate-glass-modal w-full max-w-md rounded-[28px] border border-emerald-950/15 bg-white/95 p-6 shadow-2xl dark:border-white/15 dark:bg-[#111820]/95">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2
              id="inactivity-warning-title"
              className="text-lg font-extrabold text-slate-900 dark:text-slate-100"
            >
              {t.inactivity.title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.inactivity.description}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-amber-50 py-3 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800/60">
          <Clock className="h-5 w-5 text-[#D97706]" />
          <span className="font-mono text-2xl font-extrabold tabular-nums">
            00:{String(secondsLeft).padStart(2, "0")}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => void signOut("local")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-200 dark:hover:bg-white/10 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            {t.inactivity.signOutNow}
          </button>
          <button
            type="button"
            onClick={resetActivityTimer}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-2xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
          >
            {t.inactivity.stayLoggedIn}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

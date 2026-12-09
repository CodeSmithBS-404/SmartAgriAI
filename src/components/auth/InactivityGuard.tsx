"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Clock, LogOut, ShieldAlert } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  INACTIVITY_LIMIT_MS,
  INACTIVITY_WARNING_MS,
  isPublicAuthPath,
} from "@/lib/auth-constants";

export { INACTIVITY_LIMIT_MS, INACTIVITY_WARNING_MS };

const ACTIVITY_THROTTLE_MS = 1000;

export function InactivityGuard() {
  const pathname = usePathname();
  const { authUser, signOut, recordUserActivity, lastActivityAtRef } = useApp();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const warningActiveRef = useRef<boolean>(false);
  const loggedOutRef = useRef<boolean>(false);
  const authUserRef = useRef(authUser);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    authUserRef.current = authUser;
    pathnameRef.current = pathname;
  }, [authUser, pathname]);

  const isPublicPage = isPublicAuthPath(pathname);
  const shouldGuard = Boolean(authUser) && !isPublicPage;

  const resetActivityTimer = useCallback(() => {
    recordUserActivity();
    warningActiveRef.current = false;
    loggedOutRef.current = false;
    setSecondsLeft(null);
  }, [recordUserActivity]);

  useEffect(() => {
    if (!shouldGuard) {
      warningActiveRef.current = false;
      loggedOutRef.current = false;
      void Promise.resolve().then(() => setSecondsLeft(null));
      return;
    }

    recordUserActivity();
    warningActiveRef.current = false;
    loggedOutRef.current = false;

    const handleUserActivity = () => {
      // Once the 60s warning modal is visible, require explicit "Stay Logged In" confirmation
      if (warningActiveRef.current || loggedOutRef.current) return;

      const now = Date.now();
      if (now - lastActivityAtRef.current >= ACTIVITY_THROTTLE_MS) {
        recordUserActivity();
      }
    };

    const evaluateInactivity = () => {
      if (
        loggedOutRef.current ||
        !authUserRef.current ||
        isPublicAuthPath(pathnameRef.current)
      ) {
        return;
      }

      const elapsed = Date.now() - lastActivityAtRef.current;
      const remainingMs = INACTIVITY_LIMIT_MS - elapsed;

      if (remainingMs <= 0) {
        loggedOutRef.current = true;
        warningActiveRef.current = false;
        setSecondsLeft(null);
        void signOut("inactive");
        return;
      }

      if (remainingMs <= INACTIVITY_WARNING_MS) {
        warningActiveRef.current = true;
        setSecondsLeft(Math.max(1, Math.ceil(remainingMs / 1000)));
      } else if (warningActiveRef.current) {
        warningActiveRef.current = false;
        setSecondsLeft(null);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        evaluateInactivity();
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ];

    for (const evt of activityEvents) {
      window.addEventListener(evt, handleUserActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const intervalId = window.setInterval(evaluateInactivity, 1000);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      for (const evt of activityEvents) {
        window.removeEventListener(evt, handleUserActivity);
      }
    };
  }, [lastActivityAtRef, recordUserActivity, shouldGuard, signOut]);

  if (!shouldGuard || secondsLeft === null) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inactivity-warning-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-2xl dark:border-emerald-400/20 dark:bg-[#131E1A]">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2
              id="inactivity-warning-title"
              className="text-lg font-extrabold text-slate-900 dark:text-slate-100"
            >
              Session Expiring Soon
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              For your farm account security, you will be automatically logged
              out due to inactivity in:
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
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            Sign Out Now
          </button>
          <button
            type="button"
            onClick={resetActivityTimer}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#064E3B] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
          >
            Stay Logged In
          </button>
        </div>
      </div>
    </div>
  );
}

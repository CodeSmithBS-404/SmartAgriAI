"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MonitorSmartphone,
  X,
} from "lucide-react";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { useApp } from "@/context/AppContext";
import {
  ACTIVE_TAB_SESSION_KEY,
  clearSessionActivityFromBrowser,
  detectDeviceSummary,
  LOCAL_LOGOUT_TS_KEY,
  LOGOUT_BROADCAST_KEY,
  REMEMBER_STORAGE_KEY,
  TAB_ALIVE_STORAGE_KEY,
  writeFreshLoginUserCache,
  writeLoginAtTimestamp,
  writeSessionActivityToBrowser,
} from "@/lib/session-activity";
import type { TranslationHelper } from "@/lib/translations";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function mapAuthError(message: string, t: TranslationHelper): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return t.auth.errInvalidCredentials;
  }
  if (lower.includes("email not confirmed")) {
    return t.auth.errEmailNotConfirmed;
  }
  if (lower.includes("too many requests")) {
    return t.auth.errTooManyRequests;
  }
  return message;
}

function LoginForm() {
  const searchParams = useSearchParams();
  const { t, language, syncChatLanguageToLoginLanguage } = useApp();
  const supabaseConfigured = isSupabaseConfigured();

  const urlError = searchParams.get("error");
  const initialStatus =
    searchParams.get("status") ??
    (searchParams.get("loggedOut") === "1" ? "signed_out" : null);
  const initialReason = searchParams.get("reason");

  const [bannerStatus, setBannerStatus] = useState<string | null>(initialStatus);
  const [bannerReason, setBannerReason] = useState<string | null>(initialReason);

  useEffect(() => {
    if (initialStatus || initialReason || urlError) {
      window.history.replaceState({}, "", "/login");
    }
  }, [initialReason, initialStatus, urlError]);

  const dismissAuthBanner = () => {
    setBannerStatus(null);
    setBannerReason(null);
  };

  const isSignedOutAll = bannerStatus === "signed_out_all";
  const isSignedOut = bannerStatus === "signed_out";
  const isSignedOutRemotely = bannerReason === "signed_out_remotely";
  const isSessionExpired =
    bannerReason === "session_expired" || bannerReason === "inactive";

  const activeBanner: {
    tone: "emerald" | "amber";
    icon: "check" | "remote" | "clock" | "alert";
    message: string;
  } | null = isSignedOutRemotely
    ? {
        tone: "amber",
        icon: "alert",
        message: t.auth.signedOutRemotelyNotice,
      }
    : isSessionExpired
      ? {
          tone: "amber",
          icon: "clock",
          message: t.auth.sessionExpiredNotice,
        }
      : isSignedOutAll
        ? {
            tone: "emerald",
            icon: "remote",
            message: t.auth.signedOutAllNotice,
          }
        : isSignedOut
          ? {
              tone: "emerald",
              icon: "check",
              message: t.auth.loggedOutNotice,
            }
          : null;

  const initialError =
    urlError === "supabase_not_configured"
      ? "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local."
      : urlError === "auth_callback_failed"
        ? "Email verification link expired or invalid. Please sign in or sign up again."
        : null;

  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  const isEmailValid =
    email.trim().length === 0 ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    dismissAuthBanner();

    if (!supabaseConfigured) {
      setErrorMsg(
        "Supabase environment variables are missing. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      // Clear any stale client auth/logout markers before server sign-in
      clearSessionActivityFromBrowser();
      try {
        localStorage.removeItem(LOGOUT_BROADCAST_KEY);
        localStorage.removeItem(LOCAL_LOGOUT_TS_KEY);
      } catch {
        // Ignore storage errors
      }

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          rememberMe,
        }),
        cache: "no-store",
      });

      const loginData = (await loginRes.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        user?: unknown;
        sessionVersion?: number;
        deviceId?: string;
        loginAt?: number;
      };

      if (!loginRes.ok || !loginData.ok) {
        setErrorMsg(mapAuthError(loginData.error || t.auth.errSignInGeneric, t));
        setLoading(false);
        return;
      }

      const loginAt =
        typeof loginData.loginAt === "number" ? loginData.loginAt : Date.now();
      const deviceId =
        typeof loginData.deviceId === "string" ? loginData.deviceId : "";

      writeLoginAtTimestamp(loginAt);
      writeSessionActivityToBrowser({
        loginAt,
        lastActivityAt: Date.now(),
        rememberMe,
        deviceLabel: detectDeviceSummary(),
        sessionVersion: loginData.sessionVersion ?? 1,
        deviceId: deviceId || undefined,
      });

      if (loginData.user) {
        writeFreshLoginUserCache(
          loginData.user,
          loginData.sessionVersion ?? 1
        );
      }

      try {
        sessionStorage.setItem(TAB_ALIVE_STORAGE_KEY, "1");
        if (rememberMe) {
          localStorage.setItem(REMEMBER_STORAGE_KEY, "1");
        } else {
          localStorage.removeItem(REMEMBER_STORAGE_KEY);
        }
        if (deviceId) {
          sessionStorage.setItem(ACTIVE_TAB_SESSION_KEY, deviceId);
        }
      } catch {
        // Ignore storage restrictions
      }

      syncChatLanguageToLoginLanguage(language);
      window.location.replace("/dashboard");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.auth.errSignInGeneric
      );
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell tagline={t.auth.loginTagline}>
      <div
        className="agri-grid-expand"
        data-open={Boolean(activeBanner)}
        aria-live="polite"
      >
        <div className="agri-grid-inner">
          {activeBanner && (
            <div
              role="status"
              className={`mt-5 flex items-start justify-between gap-2.5 rounded-2xl border px-3.5 py-3 text-xs font-semibold ${
                activeBanner.tone === "amber"
                  ? "border-amber-300/70 bg-amber-50/95 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/60 dark:text-amber-200"
                  : "border-emerald-300/60 bg-emerald-50 px-3.5 text-[#064E3B] dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {activeBanner.icon === "alert" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706] dark:text-amber-400" />
                ) : activeBanner.icon === "clock" ? (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706] dark:text-amber-400" />
                ) : activeBanner.icon === "remote" ? (
                  <MonitorSmartphone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                <span>{activeBanner.message}</span>
              </div>
              <button
                type="button"
                onClick={dismissAuthBanner}
                aria-label={t.common.dismiss}
                className="shrink-0 rounded-full p-0.5 opacity-70 transition-opacity hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="text-2xl font-extrabold text-[#16241B] dark:text-slate-100">
          {t.auth.signInHeading}
        </h2>
        <p className="mt-1 text-sm text-[#546B5C] dark:text-slate-400">
          {t.auth.signInDesc}
        </p>
      </div>

      <form onSubmit={handleLogin} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="text-xs font-bold uppercase tracking-wide text-[#425A4A] dark:text-slate-300"
          >
            {t.auth.emailLabel}
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273] dark:text-slate-400" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onBlur={() => setEmailTouched(true)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (bannerStatus || bannerReason) dismissAuthBanner();
              }}
              placeholder={t.auth.emailPlaceholder}
              className={`min-h-[46px] w-full rounded-2xl border bg-[var(--input-bg)] py-2.5 pl-10 pr-3.5 text-base font-medium text-[var(--input-text)] placeholder:text-[#869B8D] transition-colors focus:outline-none focus:ring-2 dark:placeholder:text-slate-500 sm:text-sm ${
                emailTouched && !isEmailValid
                  ? "border-amber-500 focus:border-amber-500 focus:ring-amber-500/20"
                  : "border-emerald-900/15 focus:border-[#064E3B] focus:ring-[#10B981]/20 dark:border-white/[0.15] dark:focus:border-[#10B981] dark:focus:ring-emerald-400/20"
              }`}
            />
          </div>
          {emailTouched && !isEmailValid && (
            <p className="mt-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              {t.auth.invalidEmailHint}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="text-xs font-bold uppercase tracking-wide text-[#425A4A] dark:text-slate-300"
          >
            {t.auth.passwordLabel}
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273] dark:text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (bannerStatus || bannerReason) dismissAuthBanner();
              }}
              placeholder={t.auth.passwordPlaceholder}
              className="min-h-[46px] w-full rounded-2xl border border-emerald-900/15 bg-[var(--input-bg)] py-2.5 pl-10 pr-12 text-base font-medium text-[var(--input-text)] placeholder:text-[#869B8D] transition-colors focus:border-[#064E3B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 dark:border-white/[0.15] dark:placeholder:text-slate-500 dark:focus:border-[#10B981] dark:focus:ring-emerald-400/20 sm:text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={
                showPassword ? t.auth.hidePassword : t.auth.showPassword
              }
              className="absolute right-1 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl text-[#6B8273] transition-colors hover:text-[#1B4332] dark:text-slate-400 dark:hover:text-emerald-300"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-emerald-950/10 bg-slate-50/80 px-3.5 py-2 dark:border-white/[0.1] dark:bg-[#17231C]/75">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t.auth.keepSignedIn}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={rememberMe}
            aria-label={t.auth.keepSignedIn}
            onClick={() => setRememberMe((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
              rememberMe
                ? "bg-emerald-500"
                : "bg-slate-200 dark:bg-white/15"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                rememberMe ? "translate-x-[24px]" : "translate-x-[4px]"
              }`}
            />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B] dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[46px] w-full min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#064E3B] to-teal-700 px-3 py-3 text-sm font-bold text-white shadow-md transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 dark:from-emerald-600 dark:to-teal-600"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4 shrink-0" />
          )}
          <span className="min-w-0 truncate">{t.auth.signInBtn}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-300">
        {t.auth.noAccount}{" "}
        <Link
          href="/signup"
          className="font-bold text-[#064E3B] underline-offset-2 hover:underline dark:text-emerald-300"
        >
          {t.auth.createAccountLink}
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#F5F6F1] dark:bg-[#080D0A]">
          <Loader2 className="h-6 w-6 animate-spin text-[#064E3B] dark:text-emerald-300" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

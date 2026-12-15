"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
} from "lucide-react";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { useApp } from "@/context/AppContext";
import {
  detectDeviceSummary,
  writeSessionActivityToBrowser,
} from "@/lib/session-activity";
import type { TranslationHelper } from "@/lib/translations";
import { createClient } from "@/lib/supabase/client";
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useApp();
  const supabaseConfigured = isSupabaseConfigured();

  const urlError = searchParams.get("error");
  const reason = searchParams.get("reason");
  const isLoggedOut = searchParams.get("loggedOut") === "1";
  const isSessionExpired =
    reason === "session_expired" || reason === "inactive";

  const initialError =
    urlError === "supabase_not_configured"
      ? "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local."
      : urlError === "auth_callback_failed"
        ? "Email verification link expired or invalid. Please sign in or sign up again."
        : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabaseConfigured) {
      setErrorMsg(
        "Supabase environment variables are missing. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(mapAuthError(error.message, t));
        setLoading(false);
        return;
      }

      const now = Date.now();
      writeSessionActivityToBrowser({
        loginAt: now,
        lastActivityAt: now,
        rememberMe,
        deviceLabel: detectDeviceSummary(),
      });

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.auth.errSignInGeneric
      );
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell tagline={t.auth.loginTagline}>
      {isLoggedOut && !isSessionExpired && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-300/60 bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-[#064E3B] dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{t.auth.loggedOutNotice}</span>
        </div>
      )}

      {isSessionExpired && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-semibold text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <span>{t.auth.sessionExpiredNotice}</span>
        </div>
      )}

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
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="min-h-[46px] w-full rounded-2xl border border-emerald-900/15 bg-[var(--input-bg)] py-2.5 pl-10 pr-3.5 text-base font-medium text-[var(--input-text)] placeholder:text-[#869B8D] transition-colors focus:border-[#064E3B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 dark:border-white/[0.15] dark:placeholder:text-slate-500 dark:focus:border-[#10B981] dark:focus:ring-emerald-400/20 sm:text-sm"
            />
          </div>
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
              onChange={(e) => setPassword(e.target.value)}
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

        <label className="flex cursor-pointer items-center gap-2.5 select-none pt-0.5">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#064E3B] focus:ring-emerald-500 dark:border-white/20 dark:bg-[#1A2430]"
          />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {t.auth.keepSignedIn}
          </span>
        </label>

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
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#064E3B] to-teal-700 px-4 py-3 text-sm font-bold text-white shadow-md transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 dark:from-emerald-600 dark:to-teal-600"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
          {t.auth.signInBtn}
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
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#EAF3ED] dark:bg-[#070B0E]">
          <Loader2 className="h-6 w-6 animate-spin text-[#064E3B] dark:text-emerald-300" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

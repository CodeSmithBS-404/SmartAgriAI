"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sprout,
  Sun,
} from "lucide-react";
import {
  LeafSproutFlourish,
  WheatStalkFlourish,
} from "@/components/common/BotanicalAccents";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useApp } from "@/context/AppContext";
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
  const { theme, toggleTheme, t } = useApp();
  const supabaseConfigured = isSupabaseConfigured();

  const urlError = searchParams.get("error");
  const reason = searchParams.get("reason");
  const isInactiveLogout = reason === "inactive";

  const initialError =
    urlError === "supabase_not_configured"
      ? "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local."
      : urlError === "auth_callback_failed"
        ? "Email verification link expired or invalid. Please sign in or sign up again."
        : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="flex min-h-screen items-center justify-center bg-[#F8F9F4] px-4 py-10 dark:bg-[#0D1512]">
      <div className="animate-fade-slide-up relative w-full max-w-md overflow-hidden rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-md dark:border-emerald-400/15 dark:bg-[#131E1A] sm:p-8">
        <WheatStalkFlourish
          sway
          className="absolute -bottom-3 -right-3 h-32 w-28 text-emerald-700 opacity-10 dark:text-emerald-300 dark:opacity-10"
        />
        <LeafSproutFlourish className="absolute -left-2 -top-2 h-20 w-20 text-amber-600 opacity-10 dark:text-amber-400 dark:opacity-10" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="group flex cursor-pointer items-center gap-3 rounded-xl transition duration-300 hover:opacity-90"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] text-white shadow-xs transition-transform duration-300 group-hover:scale-105 dark:bg-emerald-600">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1B4332] dark:text-emerald-300">
                SmartAgri AI
              </h1>
              <p className="text-xs font-medium text-[#546B5C] dark:text-slate-400">
                {t.auth.loginTagline}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compactMobile toastOnSwitch={false} />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? t.common.switchToLight : t.common.switchToDark
              }
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#DDE6D5] bg-[#FAFDF8] text-[#1B4332] transition hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {isInactiveLogout && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-semibold text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>{t.auth.inactiveNotice}</span>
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
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273] dark:text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#16241B] placeholder:text-[#869B8D] focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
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
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273] dark:text-slate-400" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full rounded-xl border border-emerald-900/15 bg-[#FAFBF7] py-2.5 pl-10 pr-10 text-sm font-medium text-[#16241B] placeholder:text-[#869B8D] focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={
                  showPassword ? t.auth.hidePassword : t.auth.showPassword
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8273] hover:text-[#1B4332] dark:text-slate-400 dark:hover:text-emerald-300"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B] dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-[#064E3B] px-4 py-3 text-sm font-bold text-white shadow-xs transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#043b2d] hover:shadow-[0_10px_24px_-8px_rgba(16,185,129,0.45)] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {t.auth.signInBtn}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#546B5C] dark:text-slate-400">
          {t.auth.noAccount}{" "}
          <Link
            href="/signup"
            className="font-bold text-[#1B4332] underline-offset-2 hover:underline dark:text-emerald-300"
          >
            {t.auth.createAccountLink}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F9F4] dark:bg-slate-950">
          <Loader2 className="h-6 w-6 animate-spin text-[#1B4332] dark:text-emerald-300" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

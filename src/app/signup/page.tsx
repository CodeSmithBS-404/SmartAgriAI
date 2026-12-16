"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { useApp } from "@/context/AppContext";
import {
  ACTIVE_TAB_SESSION_KEY,
  clearSessionActivityFromBrowser,
  detectDeviceSummary,
  LOCAL_LOGOUT_TS_KEY,
  LOGOUT_BROADCAST_KEY,
  writeLoginAtTimestamp,
  writeSessionActivityToBrowser,
} from "@/lib/session-activity";
import type { TranslationHelper } from "@/lib/translations";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { GeoLocationOption } from "@/lib/types";

function mapSignupError(message: string, t: TranslationHelper): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("user already")
  ) {
    return t.auth.errAlreadyExists;
  }
  if (lower.includes("password")) {
    return t.auth.errPasswordLength;
  }
  return message;
}

export default function SignupPage() {
  const { language, t, syncChatLanguageToLoginLanguage } = useApp();
  const supabaseConfigured = isSupabaseConfigured();

  const [fullName, setFullName] = useState("");
  const [selectedLoc, setSelectedLoc] = useState<GeoLocationOption | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(
    null
  );

  const isEmailValid =
    email.trim().length === 0 ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const hasMinLen = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const pwScore =
    password.length === 0
      ? 0
      : Math.min(
          4,
          (hasMinLen ? 1 : password.length >= 6 ? 0.5 : 0) +
            (hasNumber ? 1 : 0) +
            (hasSymbol ? 1 : 0) +
            (hasMixedCase ? 1 : 0)
        );
  const pwLevel =
    pwScore >= 3.5 ? 4 : pwScore >= 2.5 ? 3 : pwScore >= 1.5 ? 2 : 1;

  const handleSignup = async (e: React.FormEvent) => {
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
      const cleanName = fullName.trim();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: cleanName,
            farm_location: selectedLoc?.label || "",
            farm_city: selectedLoc?.name || "",
            farm_state: selectedLoc?.state || "",
            farm_lat: selectedLoc?.lat ?? null,
            farm_lon: selectedLoc?.lon ?? null,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(mapSignupError(error.message, t));
        setLoading(false);
        return;
      }

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setErrorMsg(t.auth.errAlreadyExists);
        setLoading(false);
        return;
      }

      if (data.session && data.user) {
        clearSessionActivityFromBrowser();
        try {
          localStorage.removeItem(LOGOUT_BROADCAST_KEY);
          localStorage.removeItem(LOCAL_LOGOUT_TS_KEY);
        } catch {
          // Ignore storage errors
        }

        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: cleanName,
          farm_location: selectedLoc?.label || "",
          preferred_language: language,
          updated_at: new Date().toISOString(),
        });

        const initRes = await fetch("/api/auth/session-init", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rememberMe: true,
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
          }),
          cache: "no-store",
        });

        if (!initRes.ok) {
          const initErr = (await initRes.json().catch(() => ({}))) as {
            error?: string;
          };
          setErrorMsg(initErr.error || t.auth.errSignUpGeneric);
          setLoading(false);
          return;
        }

        const initData = (await initRes.json().catch(() => ({}))) as {
          sessionVersion?: number;
          deviceId?: string;
          loginAt?: number;
        };
        const loginAt =
          typeof initData.loginAt === "number" ? initData.loginAt : Date.now();
        const deviceId =
          typeof initData.deviceId === "string" ? initData.deviceId : "";

        writeLoginAtTimestamp(loginAt);
        writeSessionActivityToBrowser({
          loginAt,
          lastActivityAt: Date.now(),
          rememberMe: true,
          deviceLabel: detectDeviceSummary(),
          sessionVersion: initData.sessionVersion ?? 1,
          deviceId: deviceId || undefined,
        });
        try {
          sessionStorage.setItem("smartagri_tab_alive", "1");
          localStorage.setItem("smartagri_remember", "1");
          if (deviceId) {
            sessionStorage.setItem(ACTIVE_TAB_SESSION_KEY, deviceId);
          }
        } catch {
          // Ignore
        }

        syncChatLanguageToLoginLanguage(language);
        window.location.replace("/dashboard");
        return;
      }

      setConfirmationEmail(email.trim());
      setLoading(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.auth.errSignUpGeneric
      );
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell tagline={t.auth.signupTagline}>
      {confirmationEmail ? (
        <div className="mt-6 space-y-4 rounded-2xl bg-emerald-50 p-5 text-sm text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
            {t.auth.confirmEmailTitle}
          </div>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {t("auth.confirmEmailDesc", { email: confirmationEmail })}
          </p>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#043b2d] dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {t.auth.goToSignIn} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              {t.auth.createAccountHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t.auth.createAccountDesc}
            </p>
          </div>

          <form onSubmit={handleSignup} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="signup-fullname"
                className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                {t.auth.fullNameLabel}
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.auth.fullNamePlaceholder}
                  className="min-h-[46px] w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] py-2.5 pl-10 pr-3.5 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 transition focus:border-[#064E3B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 dark:border-emerald-400/20 dark:placeholder:text-slate-500 dark:focus:border-[#10B981] dark:focus:ring-emerald-400/20 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-location"
                className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                {t.auth.farmLocationLabel}{" "}
                <span className="font-normal lowercase text-slate-400 dark:text-slate-500">
                  {t.auth.optionalLabel}
                </span>
              </label>
              <div className="mt-1">
                <LocationAutocomplete
                  inputId="signup-location"
                  valueLabel={selectedLoc?.label || ""}
                  onSelectLocation={(loc) => {
                    setSelectedLoc(loc);
                    setLocationNotice(null);
                  }}
                  onNotice={(msg) => setLocationNotice(msg)}
                  placeholder={t.auth.locationPlaceholder}
                  gpsButtonTitle={t.location.detectMyLocation}
                  gpsButtonLabel={t.location.detectMyLocation}
                />
              </div>
              {locationNotice && (
                <p className="mt-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  {locationNotice}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                {t.auth.emailLabel}
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onBlur={() => setEmailTouched(true)}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className={`min-h-[46px] w-full rounded-xl border bg-[var(--input-bg)] py-2.5 pl-10 pr-3.5 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 transition focus:outline-none focus:ring-2 dark:placeholder:text-slate-500 sm:text-sm ${
                    emailTouched && !isEmailValid
                      ? "border-amber-500 focus:border-amber-500 focus:ring-amber-500/20"
                      : "border-emerald-900/15 focus:border-[#064E3B] focus:ring-[#10B981]/20 dark:border-emerald-400/20 dark:focus:border-[#10B981] dark:focus:ring-emerald-400/20"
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
                htmlFor="signup-password"
                className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordHint}
                  className="min-h-[46px] w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] py-2.5 pl-10 pr-12 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 transition focus:border-[#064E3B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 dark:border-emerald-400/20 dark:placeholder:text-slate-500 dark:focus:border-[#10B981] dark:focus:ring-emerald-400/20 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={
                    showPassword ? t.auth.hidePassword : t.auth.showPassword
                  }
                  className="absolute right-1 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:text-[#064E3B] dark:hover:text-emerald-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Live 4-Segment Password Strength Meter */}
              {password.length > 0 && (
                <div className="mt-2 space-y-1.5 rounded-xl border border-slate-200/70 bg-slate-50/80 p-2.5 dark:border-white/[0.1] dark:bg-[#17231C]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="grid flex-1 grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((seg) => {
                        const active = seg <= pwLevel;
                        const color =
                          pwLevel >= 4
                            ? "bg-emerald-500"
                            : pwLevel === 3
                              ? "bg-teal-500"
                              : pwLevel === 2
                                ? "bg-amber-500"
                                : "bg-rose-500";
                        return (
                          <span
                            key={seg}
                            className={`h-1.5 rounded-full transition-colors duration-200 ${
                              active
                                ? color
                                : "bg-slate-200 dark:bg-white/10"
                            }`}
                          />
                        );
                      })}
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      {pwLevel >= 4
                        ? t.auth.pwStrengthStrong
                        : pwLevel === 3
                          ? t.auth.pwStrengthGood
                          : pwLevel === 2
                            ? t.auth.pwStrengthFair
                            : t.auth.pwStrengthWeak}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold">
                    <span
                      className={
                        hasMinLen
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-slate-500 dark:text-slate-400"
                      }
                    >
                      {hasMinLen ? "✓" : "•"} {t.auth.pwRuleChars}
                    </span>
                    <span
                      className={
                        hasNumber
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-slate-500 dark:text-slate-400"
                      }
                    >
                      {hasNumber ? "✓" : "•"} {t.auth.pwRuleNumber}
                    </span>
                    <span
                      className={
                        hasSymbol
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-slate-500 dark:text-slate-400"
                      }
                    >
                      {hasSymbol ? "✓" : "•"} {t.auth.pwRuleSymbol}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-200 dark:ring-red-800"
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
              <span className="min-w-0 truncate">{t.auth.createAccountBtn}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-300">
            {t.auth.haveAccount}{" "}
            <Link
              href="/login"
              className="font-bold text-[#064E3B] underline-offset-2 hover:underline dark:text-emerald-300"
            >
              {t.auth.signInLink}
            </Link>
          </p>
        </>
      )}
    </AuthSplitShell>
  );
}

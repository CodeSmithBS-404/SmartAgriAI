"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sprout,
  Sun,
  User,
} from "lucide-react";
import {
  LeafSproutFlourish,
  WheatStalkFlourish,
} from "@/components/common/BotanicalAccents";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { LocationAutocomplete } from "@/components/common/LocationAutocomplete";
import { useApp } from "@/context/AppContext";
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
  const router = useRouter();
  const { theme, toggleTheme, language, t } = useApp();
  const supabaseConfigured = isSupabaseConfigured();

  const [fullName, setFullName] = useState("");
  const [selectedLoc, setSelectedLoc] = useState<GeoLocationOption | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(
    null
  );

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
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: cleanName,
          farm_location: selectedLoc?.label || "",
          preferred_language: language,
          updated_at: new Date().toISOString(),
        });
        router.push("/dashboard");
        router.refresh();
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
              <Sprout className="h-6 w-6 text-[#10B981] dark:text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                SmartAgri AI
              </h1>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.auth.signupTagline}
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
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#064E3B] transition hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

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
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="signup-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.fullNamePlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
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
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  {t.auth.passwordLabel}
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordHint}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? t.auth.hidePassword : t.auth.showPassword
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#064E3B] dark:hover:text-emerald-300"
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
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-200 dark:ring-red-800"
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
                {t.auth.createAccountBtn}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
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
      </div>
    </div>
  );
}

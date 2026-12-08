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
  MapPin,
  Sprout,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function mapSignupError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("user already")
  ) {
    return "An account with this email already exists. Please sign in instead.";
  }
  if (lower.includes("password")) {
    return "Password must be at least 6 characters long.";
  }
  return message;
}

export default function SignupPage() {
  const router = useRouter();
  const supabaseConfigured = isSupabaseConfigured();

  const [fullName, setFullName] = useState("");
  const [farmLocation, setFarmLocation] = useState("");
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
      const cleanLocation = farmLocation.trim() || "Siliguri";

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: cleanName,
            farm_location: cleanLocation,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(mapSignupError(error.message));
        setLoading(false);
        return;
      }

      // Supabase returns empty identities if email is already registered when email confirmation is enabled
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setErrorMsg("An account with this email already exists. Please sign in instead.");
        setLoading(false);
        return;
      }

      if (data.session && data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: cleanName,
          farm_location: cleanLocation,
          preferred_language: "en",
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
        err instanceof Error
          ? err.message
          : "Unable to create account right now. Please try again."
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9F4] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#DDE6D5] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B4332] text-white shadow-xs">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#1B4332]">
              AgriSmart AI
            </h1>
            <p className="text-xs font-medium text-[#546B5C]">
              Create Your Farm Account
            </p>
          </div>
        </div>

        {confirmationEmail ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#40916C]/30 bg-[#EDF7F1] p-5 text-sm text-[#1B4332]">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5 text-[#40916C]" />
              Confirm your email address
            </div>
            <p className="text-xs leading-relaxed text-[#2C4032]">
              We sent a verification link to{" "}
              <strong className="font-bold">{confirmationEmail}</strong>. Click
              the link in your inbox, then sign in to open your dashboard.
            </p>
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#143326]"
            >
              Go to Sign In <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6">
              <h2 className="text-2xl font-extrabold text-[#16241B]">
                Create account
              </h2>
              <p className="mt-1 text-sm text-[#546B5C]">
                Save leaf disease scans, farm preferences, and AI agronomist
                chats securely in Supabase.
              </p>
            </div>

            <form onSubmit={handleSignup} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="signup-fullname"
                  className="text-xs font-bold uppercase tracking-wide text-[#425A4A]"
                >
                  Full Name
                </label>
                <div className="relative mt-1">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273]" />
                  <input
                    id="signup-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Rajeshwar Patel"
                    className="w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#16241B] placeholder:text-[#869B8D] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-location"
                  className="text-xs font-bold uppercase tracking-wide text-[#425A4A]"
                >
                  Farm Location (City / District)
                </label>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273]" />
                  <input
                    id="signup-location"
                    type="text"
                    required
                    value={farmLocation}
                    onChange={(e) => setFarmLocation(e.target.value)}
                    placeholder="Karnal, Haryana"
                    className="w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#16241B] placeholder:text-[#869B8D] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="text-xs font-bold uppercase tracking-wide text-[#425A4A]"
                >
                  Email Address
                </label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273]" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.com"
                    className="w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#16241B] placeholder:text-[#869B8D] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="text-xs font-bold uppercase tracking-wide text-[#425A4A]"
                >
                  Password
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8273]" />
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[#D4DFCC] bg-[#FAFDF8] py-2.5 pl-10 pr-10 text-sm font-medium text-[#16241B] placeholder:text-[#869B8D] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8273] hover:text-[#1B4332]"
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
                  className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#143326] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                Create Account
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#546B5C]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#1B4332] underline-offset-2 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";

export type UserAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface UserAvatarProps {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
  size?: UserAvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-11 w-11 text-sm",
  xl: "h-20 w-20 text-2xl sm:h-24 sm:w-24 sm:text-3xl",
};

export function getUserInitials(name?: string, email?: string): string {
  const cleanName = (name || "").trim();
  if (cleanName) {
    const words = cleanName.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0] ?? ""}${words[words.length - 1][0] ?? ""}`.toUpperCase();
    }
    if (words[0]) {
      return words[0].slice(0, 1).toUpperCase();
    }
  }
  const cleanEmail = (email || "").trim();
  if (cleanEmail) {
    return cleanEmail[0].toUpperCase();
  }
  return "F";
}

function getOptimizedAvatarUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("https://")) return null;

  if (
    trimmed.includes("res.cloudinary.com") &&
    trimmed.includes("/upload/")
  ) {
    const marker = "/upload/";
    const idx = trimmed.indexOf(marker);
    const prefix = trimmed.slice(0, idx + marker.length);
    const suffix = trimmed.slice(idx + marker.length).replace(/^[^/]*f_auto[^/]*\//, "");
    return `${prefix}f_auto,q_auto,w_160,h_160,c_fill,g_face/${suffix}`;
  }
  return trimmed;
}

export function UserAvatar({
  name,
  email,
  avatarUrl,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const safeSrc = useMemo(() => getOptimizedAvatarUrl(avatarUrl), [avatarUrl]);
  const initials = useMemo(() => getUserInitials(name, email), [name, email]);
  const showImage = Boolean(safeSrc) && failedUrl !== safeSrc;
  const sizeClass = SIZE_CLASSES[size];

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#064E3B] via-emerald-700 to-teal-600 font-semibold tracking-tight text-white shadow-xs ring-1 ring-white/25 dark:from-emerald-600 dark:via-teal-600 dark:to-emerald-700 ${sizeClass} ${className}`}
      aria-label={name || email || "Farmer Avatar"}
    >
      {showImage && safeSrc ? (
        <img
          src={safeSrc}
          alt={name || "Profile photo"}
          decoding="async"
          onError={() => setFailedUrl(safeSrc)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </span>
  );
}

import { NextRequest, NextResponse } from "next/server";

export const RATE_LIMIT_AI = 15; // 15 req/min
export const RATE_LIMIT_TRANSLATE_MANDI = 30; // 30 req/min
export const RATE_LIMIT_AUTH = 20; // 20 req/min
export const RATE_LIMIT_WINDOW_MS = 60_000;

export const MAX_PROMPT_CHARS = 4_000;
export const MAX_SEARCH_QUERY_CHARS = 80;
export const MAX_IMAGE_BYTES = Math.floor(4.5 * 1024 * 1024); // 4.5 MB
export const MAX_NUMERIC_VALUE = 100_000_000;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const RATE_LIMIT_BUCKETS = new Map<string, number[]>();
const MAX_BUCKETS = 5_000;

export function buildContentSecurityPolicy(): string {
  const isDev = process.env.NODE_ENV !== "production";
  const scriptSrc = isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://res.cloudinary.com https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://res.cloudinary.com https://api.open-meteo.com https://geocoding-api.open-meteo.com https://api.openweathermap.org https://api.data.gov.in https://nominatim.openstreetmap.org https://api.olamaps.io https://overpass-api.de https://overpass.kumi.systems https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

export function applySecurityHeaders(
  response: NextResponse,
  isHttps: boolean
): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(self), microphone=(self), geolocation=(self), payment=(), usb=()"
  );
  response.headers.set("Content-Security-Policy", buildContentSecurityPolicy());
  if (isHttps) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }
  return response;
}

export function getClientIp(request: NextRequest): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs = RATE_LIMIT_WINDOW_MS
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (RATE_LIMIT_BUCKETS.size > MAX_BUCKETS) {
    for (const [k, stamps] of RATE_LIMIT_BUCKETS.entries()) {
      if (stamps.length === 0 || stamps[stamps.length - 1] < cutoff) {
        RATE_LIMIT_BUCKETS.delete(k);
      }
    }
  }

  const prev = RATE_LIMIT_BUCKETS.get(bucketKey) ?? [];
  const active = prev.filter((ts) => ts > cutoff);

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    RATE_LIMIT_BUCKETS.set(bucketKey, active);
    return { allowed: false, retryAfterSec };
  }

  active.push(now);
  RATE_LIMIT_BUCKETS.set(bucketKey, active);
  return { allowed: true, retryAfterSec: 0 };
}

export function rateLimitResponse(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    {
      error: "Too many requests. Please wait a moment and try again.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
        "Cache-Control": "no-store",
      },
    }
  );
}

/**
 * Validates Origin/Referer against the incoming Host on mutating API requests
 * to prevent cross-site request forgery without breaking same-origin LAN/HTTPS calls.
 */
export function verifyCsrfOrigin(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const targetHost = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    request.nextUrl.host ||
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!targetHost) return null;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost !== targetHost) {
        return NextResponse.json(
          { error: "Cross-origin request blocked." },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json({ error: "Invalid Origin header." }, { status: 403 });
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      if (refHost !== targetHost) {
        return NextResponse.json(
          { error: "Cross-origin referer blocked." },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json({ error: "Invalid Referer header." }, { status: 403 });
    }
  }

  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return NextResponse.json(
      { error: "Cross-site request blocked." },
      { status: 403 }
    );
  }

  return null;
}

export function isValidUuid(val: unknown): val is string {
  return typeof val === "string" && UUID_REGEX.test(val.trim());
}

export function sanitizeSearchQuery(
  raw: unknown,
  maxLen = MAX_SEARCH_QUERY_CHARS
): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeFiniteNumber(
  raw: unknown,
  min = 0,
  max = MAX_NUMERIC_VALUE
): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

export function validateLeafImagePayload(
  rasterBase64: unknown,
  mimeType: unknown
):
  | { ok: true; base64: string; mimeType: string; byteLength: number }
  | { ok: false; error: string; status: number } {
  const mime = typeof mimeType === "string" ? mimeType.trim().toLowerCase() : "";
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
    return {
      ok: false,
      error: "Unsupported image format. Please upload a JPEG, PNG, or WebP photo.",
      status: 400,
    };
  }

  if (typeof rasterBase64 !== "string" || !rasterBase64.trim()) {
    return {
      ok: false,
      error: "Missing leaf image data. Please upload or capture a leaf photo.",
      status: 400,
    };
  }

  const cleaned = rasterBase64.replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    return {
      ok: false,
      error: "Invalid base64 image payload.",
      status: 400,
    };
  }

  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;
  const byteLength = Math.floor((cleaned.length * 3) / 4) - padding;
  if (byteLength <= 0) {
    return { ok: false, error: "Empty image upload.", status: 400 };
  }
  if (byteLength > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: "Image exceeds the 4.5 MB upload limit. Please use a smaller photo.",
      status: 413,
    };
  }

  return { ok: true, base64: cleaned, mimeType: mime, byteLength };
}

export function sanitizeCsvCell(val: string | number | undefined): string {
  const raw = String(val ?? "");
  // Prefix formula triggers (=, +, -, @, tab, CR) with ' to prevent Excel/Sheets formula injection
  const safe = /^[=+\-@\t\r]/.test(raw.trimStart()) ? `'${raw}` : raw;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

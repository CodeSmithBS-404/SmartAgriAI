export const SESSION_META_COOKIE = "smartagri_session_meta";
export const SESSION_ACTIVITY_STORAGE_KEY = "smartagri_session_activity";
export const LOGOUT_BROADCAST_KEY = "smartagri_logout_broadcast";
export const LOCAL_LOGOUT_TS_KEY = "smartagri_local_logout_ts";
export const ACTIVE_TAB_SESSION_KEY = "smartagri_active_tab_session";
export const LOGIN_AT_STORAGE_KEY = "smartagri_login_at";
export const LOGIN_AT_COOKIE = "smartagri_login_at";
export const SESSION_VER_COOKIE = "smartagri_session_ver";
export const DEVICE_ID_COOKIE = "smartagri_device_id";
export const REMEMBER_COOKIE = "smartagri_remember";
export const BROWSER_SESSION_COOKIE = "smartagri_browser_session";
export const SESSION_MODE_COOKIE = "smartagri_session_mode";
export const TAB_ALIVE_STORAGE_KEY = "smartagri_tab_alive";
export const REMEMBER_STORAGE_KEY = "smartagri_remember";
export const FRESH_LOGIN_USER_STORAGE_KEY = "smartagri_fresh_login_user";
export const FRESH_LOGIN_USER_TTL_MS = 30 * 1000; // 30s instant /login -> /dashboard handoff TTL

export const STANDARD_IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000; // 2 hours
export const STANDARD_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours

export const EXTENDED_IDLE_TIMEOUT_MS = 24 * 60 * 60 * 1000; // 24 hours
export const EXTENDED_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionActivityMeta {
  loginAt: number;
  lastActivityAt: number;
  rememberMe: boolean;
  deviceLabel: string;
  sessionVersion?: number;
  deviceId?: string;
}

export function getSessionLimits(rememberMe: boolean): {
  idleLimitMs: number;
  maxAgeMs: number;
} {
  return rememberMe
    ? {
        idleLimitMs: EXTENDED_IDLE_TIMEOUT_MS,
        maxAgeMs: EXTENDED_MAX_AGE_MS,
      }
    : {
        idleLimitMs: STANDARD_IDLE_TIMEOUT_MS,
        maxAgeMs: STANDARD_MAX_AGE_MS,
      };
}

export function isSessionExpired(
  meta: Pick<SessionActivityMeta, "loginAt" | "lastActivityAt" | "rememberMe">,
  now = Date.now()
): boolean {
  const { idleLimitMs, maxAgeMs } = getSessionLimits(Boolean(meta.rememberMe));
  const idleElapsed = now - meta.lastActivityAt;
  const ageElapsed = now - meta.loginAt;
  return idleElapsed > idleLimitMs || ageElapsed > maxAgeMs;
}

export function isLoginAgeExceeded(
  loginAtRaw: unknown,
  rememberMe: boolean,
  now = Date.now()
): boolean {
  const loginMs = parseTimestampMs(loginAtRaw);
  if (loginMs === null) return false;
  const { maxAgeMs } = getSessionLimits(rememberMe);
  return now - loginMs > maxAgeMs;
}

export function parseSessionMeta(
  raw: string | null | undefined
): SessionActivityMeta | null {
  if (!raw) return null;
  try {
    const decoded = raw.startsWith("%7B") ? decodeURIComponent(raw) : raw;
    const parsed = JSON.parse(decoded) as Partial<SessionActivityMeta>;
    if (
      typeof parsed.loginAt === "number" &&
      Number.isFinite(parsed.loginAt) &&
      typeof parsed.lastActivityAt === "number" &&
      Number.isFinite(parsed.lastActivityAt)
    ) {
      return {
        loginAt: parsed.loginAt,
        lastActivityAt: parsed.lastActivityAt,
        rememberMe: Boolean(parsed.rememberMe),
        deviceLabel:
          typeof parsed.deviceLabel === "string" && parsed.deviceLabel.trim()
            ? parsed.deviceLabel.trim()
            : "Web Browser",
        sessionVersion:
          typeof parsed.sessionVersion === "number" &&
          Number.isFinite(parsed.sessionVersion)
            ? parsed.sessionVersion
            : undefined,
        deviceId:
          typeof parsed.deviceId === "string" && parsed.deviceId.trim()
            ? parsed.deviceId.trim()
            : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function detectDeviceSummary(): string {
  if (typeof navigator === "undefined") return "Web Browser";
  const ua = navigator.userAgent || "";
  const os = /Windows/i.test(ua)
    ? "Windows"
    : /Android/i.test(ua)
      ? "Android"
      : /iPhone|iPad|iPod/i.test(ua)
        ? "iOS"
        : /Mac OS X|Macintosh/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Device";

  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Safari\//i.test(ua)
          ? "Safari"
          : "Browser";

  return `${browser} • ${os}`;
}

export function readSessionMetaCookie(): SessionActivityMeta | null {
  if (typeof document === "undefined") return null;
  try {
    const prefix = `${SESSION_META_COOKIE}=`;
    const part = document.cookie
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(prefix));
    if (!part) return null;
    return parseSessionMeta(part.slice(prefix.length));
  } catch {
    return null;
  }
}

export function writeSessionActivityToBrowser(meta: SessionActivityMeta): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SESSION_ACTIVITY_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }

  try {
    const compactPayload = encodeURIComponent(
      JSON.stringify({
        loginAt: meta.loginAt,
        lastActivityAt: meta.lastActivityAt,
        rememberMe: meta.rememberMe,
      })
    );
    const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
    const ageDirective = meta.rememberMe
      ? `; Max-Age=${Math.floor(EXTENDED_MAX_AGE_MS / 1000)}`
      : "";
    document.cookie = `${SESSION_META_COOKIE}=${compactPayload}; Path=/; SameSite=Lax${ageDirective}${secureFlag}`;
  } catch {
    // Ignore cookie errors
  }
}

export function readSessionActivityFromBrowser(): SessionActivityMeta | null {
  if (typeof window === "undefined") return null;
  const cookieMeta = readSessionMetaCookie();
  try {
    const raw = localStorage.getItem(SESSION_ACTIVITY_STORAGE_KEY);
    const localMeta = parseSessionMeta(raw);
    if (localMeta && cookieMeta) {
      return {
        ...localMeta,
        loginAt: Math.min(localMeta.loginAt, cookieMeta.loginAt),
        lastActivityAt: Math.max(
          localMeta.lastActivityAt,
          cookieMeta.lastActivityAt
        ),
        rememberMe: cookieMeta.rememberMe,
      };
    }
    return cookieMeta ?? localMeta;
  } catch {
    return cookieMeta;
  }
}

export function writeLoginAtTimestamp(isoOrMs: string | number): string {
  const ms =
    typeof isoOrMs === "number"
      ? isoOrMs
      : Number.isFinite(Date.parse(isoOrMs))
        ? Date.parse(isoOrMs)
        : Date.now();
  const iso = new Date(ms).toISOString();
  if (typeof window === "undefined") return iso;

  try {
    localStorage.setItem(LOGIN_AT_STORAGE_KEY, iso);
  } catch {
    // Ignore storage errors
  }

  try {
    const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
    const maxAgeSec = Math.floor(EXTENDED_MAX_AGE_MS / 1000);
    document.cookie = `${LOGIN_AT_COOKIE}=${encodeURIComponent(iso)}; Path=/; SameSite=Lax; Max-Age=${maxAgeSec}${secureFlag}`;
  } catch {
    // Ignore cookie errors
  }

  return iso;
}

export function readLoginAtTimestamp(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const ls = localStorage.getItem(LOGIN_AT_STORAGE_KEY);
    if (ls && Number.isFinite(Date.parse(ls))) return ls;
  } catch {
    // Ignore
  }
  try {
    const prefix = `${LOGIN_AT_COOKIE}=`;
    const part = document.cookie
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(prefix));
    if (part) {
      const val = decodeURIComponent(part.slice(prefix.length));
      if (val && Number.isFinite(Date.parse(val))) return val;
    }
  } catch {
    // Ignore
  }
  const meta = readSessionActivityFromBrowser();
  if (meta?.loginAt && Number.isFinite(meta.loginAt)) {
    return new Date(meta.loginAt).toISOString();
  }
  return null;
}

export function clearLoginAtTimestamp(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LOGIN_AT_STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    document.cookie = `${LOGIN_AT_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  } catch {
    // Ignore
  }
}

export function parseTimestampMs(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === "string" && raw.trim()) {
    const asNum = Number(raw);
    if (Number.isFinite(asNum) && asNum > 1_000_000_000_000) {
      return asNum;
    }
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
}

export function clearSessionActivityFromBrowser(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION_ACTIVITY_STORAGE_KEY);
    localStorage.removeItem(REMEMBER_STORAGE_KEY);
    sessionStorage.removeItem(ACTIVE_TAB_SESSION_KEY);
    sessionStorage.removeItem(TAB_ALIVE_STORAGE_KEY);
    sessionStorage.removeItem(FRESH_LOGIN_USER_STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    document.cookie = `${SESSION_META_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    document.cookie = `${REMEMBER_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    document.cookie = `${BROWSER_SESSION_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    document.cookie = `${DEVICE_ID_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    document.cookie = `${SESSION_MODE_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  } catch {
    // Ignore
  }
  clearLoginAtTimestamp();
}

export interface FreshLoginUserPayload {
  user: {
    id: string;
    email?: string;
    created_at?: string;
    user_metadata?: Record<string, unknown>;
  };
  sessionVersion: number;
  savedAt: number;
}

export function writeFreshLoginUserCache(
  user: unknown,
  sessionVersion = 1
): void {
  if (typeof window === "undefined") return;
  if (!user || typeof user !== "object" || !("id" in user)) return;
  try {
    const payload: FreshLoginUserPayload = {
      user: user as FreshLoginUserPayload["user"],
      sessionVersion,
      savedAt: Date.now(),
    };
    sessionStorage.setItem(
      FRESH_LOGIN_USER_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore sessionStorage errors
  }
}

export function readFreshLoginUserCache(): FreshLoginUserPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(FRESH_LOGIN_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FreshLoginUserPayload>;
    if (
      !parsed?.user?.id ||
      typeof parsed.savedAt !== "number" ||
      Date.now() - parsed.savedAt > FRESH_LOGIN_USER_TTL_MS
    ) {
      sessionStorage.removeItem(FRESH_LOGIN_USER_STORAGE_KEY);
      return null;
    }
    return {
      user: parsed.user,
      sessionVersion:
        typeof parsed.sessionVersion === "number" ? parsed.sessionVersion : 1,
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function isClientTabSessionAuthorized(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const isRemembered =
      localStorage.getItem(REMEMBER_STORAGE_KEY) === "1" ||
      document.cookie.includes(`${SESSION_MODE_COOKIE}=remember`);
    const isTabAlive = sessionStorage.getItem(TAB_ALIVE_STORAGE_KEY) === "1";
    return isRemembered || isTabAlive;
  } catch {
    return false;
  }
}

export function formatSessionDuration(elapsedMs: number): string {
  const safeMs = Math.max(0, elapsedMs);
  const totalMinutes = Math.floor(safeMs / 60000);
  if (totalMinutes < 1) return "<1m";
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

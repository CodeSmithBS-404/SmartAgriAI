# SmartAgri AI

**SmartAgri AI** is a multilingual (**English**, **Hindi (हिन्दी)**, **Bengali (বাংলা)**) precision-agriculture platform built with **Next.js 16 (Turbopack)**, **React 19**, **Tailwind CSS v4**, **Supabase**, **Cloudinary**, **Google Gemini AI**, **AGMARKNET (`data.gov.in`)**, **Open-Meteo**, **OpenWeatherMap**, and **Ola Maps / Leaflet**.

It brings together real-time field weather telemetry, crop growth stage tracking, computer-vision leaf disease diagnostics, multi-location mandi & MSP intelligence, nearby cold storage mapping, a seasonal **Farm Khata** ledger, and a persistent **Agri Copilot** inside a calm, dual-theme mobile & desktop workspace.

---

## Architecture & Tech Stack

| Layer | Technologies & Implementation |
| --- | --- |
| **Framework** | Next.js `^16.5.1` (App Router, Turbopack, `src/proxy.ts`), React `^19.3.1`, TypeScript `^6.0.3` |
| **Styling & Motion** | Tailwind CSS `^4.3.5`, Lucide React, Framer Motion, Recharts, GPU `translate3d`/`skewX` HTML-wrapper animations |
| **Auth & Storage** | Supabase (`@supabase/ssr`, `@supabase/supabase-js`) Auth + PostgreSQL + RLS + Realtime Broadcast, plus IndexedDB offline fallback |
| **AI & Vision** | Google Gemini (`@google/genai`, `src/lib/gemini.ts`: `gemini-3.5-flash-lite`, `gemini-2.5-flash-lite`, `gemini-2.5-flash`, `gemini-3.8-flash`) |
| **Media Storage** | Cloudinary (`cloudinary` v2, uploaded to `smartagri/leaf-scans`) |
| **Weather & Maps** | Open-Meteo, OpenWeatherMap, India Open Government Data AGMARKNET (`data.gov.in`), Ola Maps API, OpenStreetMap Overpass API, Leaflet |

---

## Authentication & Multi-Device Session Security

- **Atomic Server Sign-In (`POST /api/auth/login`):** Authenticates email/password server-side and returns all Supabase `sb-*` auth cookies plus session metadata cookies (`smartagri_session_ver`, `smartagri_device_id`, `smartagri_login_at`, `smartagri_remember`, `smartagri_browser_session`) in a single HTTP response with HTTP/HTTPS-aware flags (`secure: isHttps`, `sameSite: "lax"`, `path: "/"`), enabling seamless sign-in on both local HTTP LAN testing (`http://192.168.x.x:3000`) and HTTPS production.
- **Immediate Signup & Resilient Client Hydration:**
  - `POST /api/auth/session-init` supports `{ accessToken, refreshToken, rememberMe }` hydration via `supabase.auth.setSession(...)`.
  - `GET /api/auth/session-check` serves as an authoritative server fallback if browser-client session storage hasn't settled immediately after login, paired with a 4-second failsafe so `/dashboard` never hangs on loading skeletons.
- **Deterministic `session_version` Revocation & Realtime Broadcast:**
  - Local sign-out clears only the current browser (`scope: "local"`).
  - **Sign Out All Devices** (`scope: "global"`) increments `user_metadata.session_version` and broadcasts `force_logout` over Supabase Realtime so other active devices are immediately signed out cleanly.
- **Browser-Session vs. Remember Me Enforcement (`src/proxy.ts`, `src/lib/sessionGuard.ts`):** When **Keep me signed in** is off, `smartagri_browser_session` has no `maxAge` or `expires`, letting browsers delete it on close so reopening `/dashboard` redirects straight to `/login` at the proxy edge without flashing dashboard content.
- **Standard Per-Device Redirect Banners (`src/app/login/page.tsx`):**
  - Local sign-out: `/login?status=signed_out` -> `"You have been signed out."`
  - Initiating device global sign-out: `/login?status=signed_out_all` -> `"You have been signed out of all devices."`
  - Remote devices ended from elsewhere: `/login?reason=signed_out_remotely` -> `"Your session was ended from another device. Please sign in again."`
  - Idle timeout: `/login?reason=session_expired` -> `"Your session expired due to inactivity. Please sign in again."`
  - Browser close / fresh visit: clean `/login` with zero banner. Query parameters are cleared immediately via `window.history.replaceState({}, "", "/login")`.
- **Hardened App & API Security (`src/lib/apiSecurity.ts`, `next.config.ts`):**
  - Strict Content Security Policy (CSP), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` headers.
  - CSRF Origin validation and sliding-window per-IP rate limiting across auth and AI/data endpoints.
  - Strict image MIME/size validation on uploads, `sanitizeCsvCell()` formula-injection protection on Farm Khata exports, HTTP-safe `createSafeUUID()` (`src/lib/uuid.ts`), and PostgreSQL RLS with `anon` revoked on private user tables.

---

## Atmospheric UI & Responsive Experience

- **Calm Dual-Theme Ambient Backdrop (`src/components/common/AgriMotionBackground.tsx`, `src/lib/paddyGeometry.ts`):**
  - Low-opacity pastel Light Mode watercolor sage/oat-cream scenery (`opacity-[0.28]` dashboard / `0.38` login) and quiet muted moonlit Dark Mode scenery (`opacity-[0.34]` dashboard / `0.42` login) uniting drooping ripe paddy, braided golden wheat (`WheatStalkSvg`), leafy pulse sprigs (`PulseSprigSvg`), taller meadow grass, faint breeze ribbons, and a muted slow-rolling cylindrical hay bale (`52s` desktop / `26s` mobile).
  - Theme-triggered softly blurred radial Sun (Light Mode) and astronomically calculated Lunar-Phase Moon (`src/lib/lunarPhase.ts`, Dark Mode).
  - Locked `100dvh` foreground scroll container with pinned desktop sidebar (`256px` expanded / `76px` icon rail), crisp `bg-white/[0.95] dark:bg-[#111C26]/[0.95]` cards, `prefers-reduced-motion` support, and Next.js `devIndicators: { position: "bottom-right" }`.
- **Full Mobile (`360px–430px`) & Desktop (`1024px–1920px`) Parity:** Responsive 5-tab mobile floating glass dock + "More" tools sheet and desktop rail navigation.

---

## Complete Module Guide

1. **Dashboard (`DashboardView`):** Equal-height KPI cards (`Soil Health Score`, `24h Rain Risk`, live changeable multilingual `Active Crop Stage`, and `Top Mandi Prices`), 7-day weather & spray suitability forecast (`Open-Meteo` + `OpenWeatherMap`), and horizontally scrollable 24-hour Spray & Field Window timeline.
2. **Agri Copilot (`AgronomistChatView`):** Context-aware multilingual agronomy assistant with isolated `chatLanguage` (locked to login language until switched), instant cached in-chat translation (`/api/translate-chat`), background-resilient answering, ChatGPT-style collapsible history side rail, pin/rename/delete (`...`) actions, and exportable advice.
3. **AI Leaf Scanner (`LeafScannerView`):** Live `getUserMedia` camera viewfinder (desktop webcam + mobile rear camera with `OverconstrainedError` fallback), client-side image clarity check, circular dot-ripple scan overlay, lightbox image preview inside diagnosis reports, Organic vs. Chemical treatment tabs, Cloudinary (`smartagri/leaf-scans`) image hosting, and collapsible scan history rail synced to `public.scan_history` + IndexedDB.
4. **Smart Suggestions & Variety Radar (`SuggestionsView`):** Title-Case normalized crop selector, live AGMARKNET variety filter strip (`src/lib/cropVarieties.ts`), multi-location cross-market price discovery matrix (`/api/mandi/lookup`), and integrated Field Dosage Calculator access.
5. **Mandi & Profit (`MarketPricesView`):** Live regional mandi prices paired with Official Government of India MSP benchmarks (`Kharif 2026–27` & `RMS 2026–27 / 2027–28` via `src/lib/mspData.ts`), **Per Quintal (`₹/qtl`) ↔ Per Kg (`₹/kg`)** unit toggle, transport cost input, and Net Take-Home Profit ranking.
6. **Farm Khata (`FarmKhataView`):** Season and per-crop Expense & Harvest Sale P&L ledger with inline editing, sanitized CSV export (`sanitizeCsvCell`), WhatsApp summary sharing, and dual Supabase (`public.farm_khata_entries`) + IndexedDB sync.
7. **Crop Advisor & Dosage Calculator (`CropAdvisorView`):** NPK/soil condition inputs, crop recommendations, and area-based seed/fertilizer/spray dosage planning.
8. **Post-Harvest & Cold Storage (`PostHarvestStorageView`):** AI `"Sell Now vs. Store"` advisor (`/api/market-advice`), Tier 1 Ola Maps + Tier 2 Overpass nearby cold storage finder (`/api/cold-storage`, 50–100 km radius), live `watchPosition` GPS + draggable pin, and a permanently Light-Mode Leaflet map.
9. **Installable PWA (`src/app/manifest.ts`):** Standalone web-app manifest for mobile home-screen installation and offline snapshot fallback.

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and supply your own API keys (never commit `.env.local` or real secrets):
```bash
cp .env.example .env.local
```

| Variable | Purpose | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client key (both supported by `src/lib/supabase/config.ts`) | Yes |
| `GEMINI_API_KEY` | Google Gemini AI key (Scanner, Advisor, Market Advice, Copilot, Translation) | Yes |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary image upload storage (`smartagri/leaf-scans`) | Yes |
| `DATA_GOV_API_KEY` | data.gov.in API key for live AGMARKNET mandi rates | Yes |
| `OPENWEATHER_API_KEY` | OpenWeatherMap telemetry alongside Open-Meteo | Yes |
| `OLA_MAPS_API_KEY` | Enables Tier 1 Ola Maps Cold Storage Places search | Optional |
| `NEXT_PUBLIC_APP_URL` | Canonical production origin URL | Optional |

### 3. Run Database Schema Migration in Supabase
Open **Supabase Dashboard -> SQL Editor**, paste [`supabase/storage_schema.sql`](supabase/storage_schema.sql), and execute it.

The script idempotently creates/updates tables, indexes, `authenticated` grants, `anon` privilege revocations, and user-scoped Row Level Security (`auth.uid() = id` / `auth.uid() = user_id`) for:
- `public.profiles`
- `public.chat_sessions`
- `public.chat_messages`
- `public.scan_history`
- `public.farm_khata_entries`

### 4. Configure Supabase Authentication URLs
In **Supabase Dashboard -> Authentication -> URL Configuration**:
- Set **Site URL** to `http://localhost:3000` (local) or your production domain (e.g. `https://your-app.vercel.app`).
- Add **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://your-app.vercel.app/auth/callback`

### 5. Start Development Server
```bash
npm run dev
```

---

## Production Deployment Checklist (Vercel)

1. Push the repository to GitHub/GitLab and import into Vercel.
2. Add all variables from `.env.example` in **Vercel -> Project Settings -> Environment Variables**.
3. Run [`supabase/storage_schema.sql`](supabase/storage_schema.sql) against your production Supabase project.
4. Set **Site URL** and **Redirect URLs** (`/auth/callback`) in Supabase Authentication settings to match your Vercel domain.
5. Verify sign-in/sign-up (`/login` -> `/dashboard`), multi-device global sign-out, `/api/diagnose`, `/api/agronomist`, `/api/khata`, and `/api/cold-storage`.

---

## Verification Commands

```bash
npm run lint
npm run build
```

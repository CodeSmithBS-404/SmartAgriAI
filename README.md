# SmartAgri AI

**SmartAgri AI** is a multilingual (**English**, **Hindi (हिन्दी)**, **Bengali (বাংলা)**) precision-agriculture platform built with **Next.js 16 (Turbopack)**, **React 19**, **Tailwind CSS v4**, **Supabase**, **Cloudinary**, **Google Gemini AI**, **AGMARKNET (`data.gov.in`)**, **Open-Meteo**, **OpenWeatherMap**, and **Ola Maps / Leaflet**.

It combines real-time field weather and pest-risk intelligence, crop growth stage tracking, computer-vision leaf disease diagnostics, multi-location mandi & MSP analytics, nearby cold storage mapping, a seasonal **Farm Khata** ledger, a unified **History & Profile** hub, and a persistent **Agri Copilot** inside a calm, dual-theme workspace.

---

## Tech Stack

| Layer | Technologies & Implementation |
| --- | --- |
| **Framework** | Next.js `^16.5.1` (App Router, Turbopack, `src/proxy.ts`), React `^19.3.1`, TypeScript `^6.0.3` |
| **Styling & Motion** | Tailwind CSS `^4.3.5`, Lucide React, Framer Motion, Recharts, GPU `translate3d`/`skewX` animations |
| **Auth & Persistence** | Supabase (`@supabase/ssr`, `@supabase/supabase-js`) Auth + PostgreSQL + RLS + Realtime Broadcast, paired with IndexedDB offline storage |
| **AI & Vision** | Google Gemini (`@google/genai`, `src/lib/gemini.ts`: `gemini-3.5-flash-lite` → `gemini-4-hydrogen` → `gemini-3.8-flash`) |
| **Media Storage** | Cloudinary (`cloudinary` v2, uploaded to `smartagri/leaf-scans` and `smartagri/avatars`) |
| **Weather & Maps** | Open-Meteo, OpenWeatherMap, India Open Government Data AGMARKNET (`data.gov.in`), Ola Maps API, OpenStreetMap Overpass API, Leaflet |

---

## Core Modules & UX Highlights

- **Atmospheric UI, Deterministic Light/Dark Persistence & Orbital Ripple Loader:**
  - `<AgriRippleLoader />` (`src/components/AgriRippleLoader.tsx`, `src/app/loading.tsx`, `src/app/dashboard/loading.tsx`) uses 4 lightweight GPU-composited layers (two staggered expanding water ripples, one rotating rounded-cap SVG orbital arc, and a breathing SmartAgri crest) portaled cleanly via `createPortal` (`100dvh`) with a `280ms` cross-fade into `/dashboard` (`HomeClient.tsx`) and `220ms` scoped fade in Agri Copilot (`variant="contained"`).
  - `<ThemeInitScript />` (`src/components/ThemeInitScript.tsx`, `src/app/layout.tsx`) uses React 19 `useServerInsertedHTML` + synchronized `smartagri_theme` (`localStorage` + HTTP/HTTPS cookie, Light-first default) for zero-FOUC theme persistence across page refreshes.
  - `<AgriMotionBackground />` (`src/components/common/AgriMotionBackground.tsx`, `src/lib/paddyGeometry.ts`) renders a calm Light/Dark field backdrop uniting drooping ripe paddy, braided golden wheat, leafy pulse sprigs, meadow grass, breeze ribbons, a slow-rolling cylindrical hay bale (desktop `md+`), blurred Sun (Light), and astronomical Lunar-Phase Moon (`src/lib/lunarPhase.ts`, Dark), locked inside `100dvh`: completely static on mobile (`< 768px`) for 60fps scroll, capped at `<= 3` animated desktop GPU layers, and paused automatically when `document.hidden`, `authLoading`, `!isBootReady`, or active camera/modal dialogs (`smartagri:bg-pause`).
  - Full Mobile (`360px–430px`) & Desktop (`1024px–1920px`) parity with pinned desktop sidebar, 5-tab mobile bottom glass dock + "More" tools sheet, floating `z-[70]` portal drawers, **`Ctrl+K` / `⌘+K` Quick Jump Palette** (`src/components/QuickJumpPalette.tsx`), and `devIndicators: { position: "bottom-right" }`.
- **Dashboard (`DashboardView`):** Equal-height KPI cards (`Soil Health Score`, `24h Rain Risk`, live changeable multilingual `Active Crop Stage`, `Top Mandi Prices`), 24-hour scrollable Spray & Field Window, 7-day weather & spray suitability chart (`Open-Meteo` + `OpenWeatherMap`), and interactive **Pest & Disease Risk Radar**.
- **Agri Copilot (`AgronomistChatView`):** Context-aware multilingual AI agronomy assistant with isolated `chatLanguage`, memoized `<CopilotComposer />` & `<ChatMessageBubble />` components for zero-lag typing, minimal single-line auto-expanding Ask bar above the mobile dock, collapsible floating rounded (`z-[70]`) history drawer with `...` pin/rename/delete actions, compact single-row action strip (`GEMINI AI` / `Copy` / `Listen` / `Share`), `<UserAvatar />` user bubbles, instant cached in-chat translation (`/api/translate-chat`) with scoped `contained` ripple feedback, background-resilient answering, and Web `SpeechRecognition` voice input.
- **AI Leaf Scanner (`LeafScannerView`):** Live `getUserMedia` camera viewfinder (desktop webcam + mobile rear camera with `OverconstrainedError` fallback), non-blocking `URL.createObjectURL` + `canvas.toBlob` preview pipeline (`src/lib/imagePrep.ts`, base64 encoded only on diagnosis submit), `96×96` frame-yielded HSV foliage & Laplacian sharpness clarity check (`src/lib/dsa/leafAnalytics.ts`), circular dot-ripple scan animation, embedded preview + Lightbox modal inside `DiagnosisReportCard`, Organic vs. Chemical treatment tabs, Cloudinary (`smartagri/leaf-scans`) uploads with responsive `w_160,h_160,c_fill` / `w_960,c_limit` delivery (`src/lib/cloudinary-url.ts`), and floating rounded `z-[70]` scan history drawer synced to `public.scan_history` + IndexedDB.
- **Smart Autocomplete, Variety Radar & Mandi Auto-State Sync (`SmartAutocompleteInput`, `searchCatalog.ts`):**
  - Portal-based `<SmartAutocompleteInput />` (`src/components/SmartAutocompleteInput.tsx`) powered by `src/lib/searchCatalog.ts` (`INDIA_FARM_LOCATIONS`, `COMMON_FARM_CROPS`) across Top Header location search, Mandi filters, Suggestions (`SuggestionsView`), Cold Storage city search, Farm Khata, and Profile crop entry.
  - **Mandi & Profit (`MarketPricesView`):** Selecting or searching a city/district/market automatically resolves and syncs its Indian state (`resolveIndianStateFromCity` + `/api/geocode` fallback) with a 3-second `Auto-synced` indicator, live AGMARKNET rates benchmarked against GoI MSP (`src/lib/mspData.ts`), **Per Quintal (`₹/qtl`) ↔ Per Kg (`₹/kg`)** toggle, and an editable **"Net Realization After Transport & Mandi Cost"** estimator across mobile cards and desktop tables.
- **History & Profile Hub (`HistoryProfileView`) & `<UserAvatar />`:**
  - Modernized farmer profile hero card with Cloudinary profile photo upload/removal (`POST` & `DELETE /api/profile/avatar` → `smartagri/avatars`), automatic clean name-initials fallback (`<UserAvatar />`) synced live across headers, sidebar, and Agri Copilot bubbles, inline profile editing (name, phone, farm name, primary crop, acreage/bigha, soil, location), 4 live KPI snapshot cards, unified searchable activity feed (`All Activity | AI Chats | Leaf Scans | Farm Khata`), quick Light/Dark + `EN`/`HI`/`BN` toggles, and session security controls.
- **Farm Khata (`FarmKhataView`):** Season and per-crop Expense & Harvest Sale P&L ledger with inline editing, formula-safe CSV export (`sanitizeCsvCell`), WhatsApp sharing, and dual Supabase (`public.farm_khata_entries`) + IndexedDB persistence.
- **Crop Advisor & Dosage Calculator (`CropAdvisorView`, `DosageCalculatorCard.tsx`):** Soil/NPK recommendations and interactive **Acre / Bigha (WB-Assam, Bihar-UP, Standard) / Katha / Hectare** Urea-DAP-MOP & spray dosage calculations.
- **Post-Harvest & Cold Storage (`PostHarvestStorageView`):** AI `"Sell Now vs. Store"` engine (`/api/market-advice`), Tier 1 Ola Maps + Tier 2 Overpass nearby cold storage finder (`/api/cold-storage`), live `watchPosition` GPS + draggable fine-tune pin, and a permanently Light-Mode **Leaflet** map.
- **Practical DSA Engine (`src/lib/dsa/`):**
  - **Multi-Criteria Mandi Ranking & Haversine Sorting (`src/lib/dsa/geoRanking.ts`):** Computes `haversineKm` against major Indian APMC coordinates and scores records (`55%` Net Realization Price + `35%` inverse Haversine proximity + `10%` freshness/MSP bonus) with **Best For You**, **Nearest First**, **Highest Net Price**, and **Highest Modal Price** sort pills plus `Best Match` / `Nearby` / `Best Net` badges across Mandi & Profit, Suggestions, and Cold Storage.
  - **Prefix + Bounded Levenshtein Fuzzy Search (`src/lib/dsa/fuzzySearch.ts`):** Handles minor typos (`silguri`, `patn`, `potao`, `mustrd`) deterministically across `<SmartAutocompleteInput />`, Header Location, and `Ctrl+K` Quick Jump (`maxDistance <= 2`).
  - **Sliding-Window Spray Optimizer (`src/lib/dsa/sprayWindow.ts`):** Scans a contiguous `k = 3`-hour sliding window over 24h weather slots to surface the safest spraying window inside `SprayFieldWindow`.
  - **`O(1)` Generic LRU Cache (`src/lib/dsa/lruCache.ts`, `src/lib/geocodeClient.ts`):** `Map`-backed TTL caches for client geocoding (`50` / `30m`), Mandi lookups (`40` / `5m`), and Agri Copilot in-chat translations (`30` / `30m`).
- **Performance, Instant Auth & Edge Caching:** `vercel.json` pinned to **Mumbai (`bom1`)**; `next.config.ts` with `compress: true`, `images.unoptimized: false`, and `experimental.optimizePackageImports: ["lucide-react"]`; instant first-paint `/login` with zero boot-loader blocking and skipped farm/auth waterfalls on public auth routes; `0ms` post-login `/dashboard` user hydration via `smartagri_fresh_login_user` (`30s` TTL `sessionStorage`) without waiting on sequential `getUser()` + `session-check` calls; immediate `src/proxy.ts` passthrough (`0ms`, zero Supabase instantiation) for `/login`, `/signup`, `/api/auth/*`, `/_next/*`, manifests, and static assets; dynamic `next/dynamic` code-splitting for secondary tabs, `ColdStorageMap`, and `QuickJumpPalette`; memoized `AppContext` value; `useDeferredValue` filtering paired with initial `24`-row list caps (`Show More` expansion) and CSS `[content-visibility:auto]` across Mandi, Suggestions, Khata, History, and Scan Rail; GPU-only `transform`/`opacity` progress & slider transitions with zero heavy `backdrop-blur-lg/xl/2xl` on scrolling containers; `decoding="async"` + compact `160×160` Cloudinary thumbnails; and `Cache-Control: public, s-maxage=300, stale-while-revalidate=600` on public `/api/geocode`, `/api/weather`, and `/api/mandi-prices` routes.

---

## Authentication, Persistence & Security Architecture

- **Atomic Server Login (`POST /api/auth/login`):** Authenticates email/password server-side and returns Supabase `sb-*` auth cookies plus session cookies (`smartagri_session_ver`, `smartagri_device_id`, `smartagri_login_at`, `smartagri_remember`, `smartagri_browser_session`) in one HTTP response using `sameSite: "lax"`, `path: "/"`, `secure: isHttps` so login works cleanly over both HTTP LAN (`http://192.168.x.x:3000`) and HTTPS production.
- **Signup & Hydration Resilience:** `POST /api/auth/session-init` supports `{ accessToken, refreshToken, rememberMe }` session hydration, while `GET /api/auth/session-check` provides an authoritative server fallback alongside a 4-second hydration failsafe in `AppContext.tsx`.
- **Deterministic `session_version` & Realtime Broadcast:** Local sign-out clears only the current device (`scope: "local"`). Only **Sign Out All Devices** (`scope: "global"`) increments `user_metadata.session_version` and broadcasts `force_logout` over Supabase Realtime.
- **Browser-Session Enforcement & Standard Auth Banners (`src/proxy.ts`, `src/lib/sessionGuard.ts`):**
  - Unchecked **Keep me signed in** issues session-only `smartagri_browser_session` (no `maxAge`/`expires`), letting browsers clear it on close so `/dashboard` redirects straight to `/login` at the proxy edge without flashing content.
  - Per-device redirects strip query parameters cleanly via `window.history.replaceState({}, "", "/login")`: `?status=signed_out`, `?status=signed_out_all`, `?reason=signed_out_remotely`, `?reason=session_expired`, or clean `/login`.
- **API & App Security (`src/lib/apiSecurity.ts`, `next.config.ts`):**
  - Content Security Policy (CSP), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
  - CSRF Origin checks, sliding-window per-IP/user rate limiting, strict MIME + binary signature validation (rejecting SVG/HTML) for leaf scans and profile avatars, `sanitizeCsvCell()` CSV formula-injection escaping, HTTP-safe `createSafeUUID()` (`src/lib/uuid.ts`), and Supabase PostgreSQL RLS with `anon` revoked on private tables.

---

## Local Setup & Production Deployment

### 1. Install & Configure Environment Variables
```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` using placeholder templates from [`.env.example`](.env.example) (never commit real secrets):

| Variable | Purpose | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client key (either supported by `src/lib/supabase/config.ts`) | Yes |
| `GEMINI_API_KEY` | Google Gemini AI API key | Yes |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary media storage (`smartagri/leaf-scans`, `smartagri/avatars`) | Yes |
| `DATA_GOV_API_KEY` | data.gov.in AGMARKNET mandi price key | Yes |
| `OPENWEATHER_API_KEY` | OpenWeatherMap key alongside Open-Meteo | Yes |
| `OLA_MAPS_API_KEY` | Tier 1 multi-result Cold Storage Places search | Optional |
| `NEXT_PUBLIC_APP_URL` | Canonical deployment URL | Optional |

### 2. Provision Supabase Database (`supabase/storage_schema.sql`)
Open **Supabase Dashboard -> SQL Editor**, paste [`supabase/storage_schema.sql`](supabase/storage_schema.sql), and run it. It idempotently configures tables, columns (`avatar_url`, `phone`, `created_at`), indexes, `authenticated` grants, `anon` revocations, and user-scoped RLS policies for:
- `public.profiles`
- `public.chat_sessions`
- `public.chat_messages`
- `public.scan_history`
- `public.farm_khata_entries`

### 3. Configure Supabase Auth URLs
In **Supabase Dashboard -> Authentication -> URL Configuration**:
- **Site URL:** `http://localhost:3000` (local) or `https://your-app.vercel.app` (production)
- **Redirect URLs:** `http://localhost:3000/auth/callback` and `https://your-app.vercel.app/auth/callback`

### 4. Run Locally & Deploy to Vercel
```bash
npm run dev
```
For **Vercel**, push your repository, deploy with the **Mumbai (`bom1`)** region recommended for low-latency Indian AGMARKNET/weather/Supabase traffic, add all variables from `.env.example` under **Project Settings -> Environment Variables**, ensure [`supabase/storage_schema.sql`](supabase/storage_schema.sql) and Supabase Auth **Site URL / Redirect URLs** match your Vercel domain, and verify with:
```bash
npm run lint
npm run build
```

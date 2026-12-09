# SmartAgri AI (`SmartAgriAI`) — Smart Agriculture Assistant

> **All-India precision farming co-pilot uniting Gemini Vision leaf diagnostics, real-time OpenWeatherMap field advisories, resilient AGMARKNET mandi pricing, and Supabase cloud persistence.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-064E3B?style=for-the-badge&logo=vercel&logoColor=white)](https://smart-agri-ai-ghost-70e5.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_Postgres-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-Vision_&_Chat-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

**Live Deployment:** [https://smart-agri-ai-ghost-70e5.vercel.app](https://smart-agri-ai-ghost-70e5.vercel.app)

---

## Overview

**SmartAgri AI** helps Indian farmers and agronomists turn fragmented weather, market, soil, and crop-health data into immediate field actions from a single sunlight-readable, mobile-first workspace:

- Diagnoses leaf diseases, pest damage, nutrient deficiencies, and abiotic stress directly from smartphone photos using **Google Gemini Vision**.
- Converts live **OpenWeatherMap** conditions for any Indian city, town, village, or 6-digit PIN code into **Spray & Irrigation Suitability** advisories.
- Streams wholesale commodity prices from India's official **AGMARKNET (`data.gov.in`)** dataset across all **28 States and 8 Union Territories**, backed by regional indicative fallbacks and an interactive **Profit Estimator**.
- Persists farmer profiles, saved farm locations, leaf scan records, and multilingual chat history securely in **Supabase PostgreSQL** with Row Level Security (RLS).

---

## Key Features

### 1. Advanced AI Leaf Scanner (`/api/analyze-leaf` & `/api/leaf-scan`)
- **Client-Side Canvas Image Compression:** Resizes uploads in the browser via HTML5 `<canvas>` (longest edge capped at `1024px`, progressive JPEG compression keeping payloads strictly under `480 KB` / `< 500 KB`) to eliminate `413 Request Entity Too Large` failures on 12MP+ smartphone photos.
- **Safe Non-Plant Guard:** Detects non-plant images (e.g., faces, indoor objects) and returns structured `is_plant: false` guidance instead of hallucinating crop diseases.
- **Multi-Stage Gemini Vision Diagnostics:** Returns crop name, condition category (*Healthy*, *Fungal/Bacterial/Viral Disease*, *Pest Infestation*, *Nutrient Deficiency*, *Environmental/Abiotic Stress*), severity (`Low`, `Moderate`, `Critical`), confidence score, visual symptoms, tabbed **Organic Treatment**, **Chemical Treatment** (with dosage caution), and **Prevention Steps**.
- **Field Sharing & Persistence:** Safe `content-type` / HTTP error handling, camera-first mobile capture + sample crop presets, Supabase `scan_history` saving, AI Chat follow-up handoff, and **One-Tap WhatsApp Share** in English, Hindi, or Bengali.

### 2. All-India Location Intelligence & Global Sync (`AppContext` + `/api/geocode` + `/api/ip-location`)
- **Single Source of Truth:** Unified `location` state (`city`, `district`, `state`, `lat`, `lon`, `country`, `label`) in `src/context/AppContext.tsx`, persisted to `localStorage` and synced to the user's Supabase profile + auth metadata.
- **Reactive Cross-Tab Synchronization:** Updating the top-bar location (or GPS auto-detect) automatically cancels stale requests via `AbortController` and refreshes **Weather & Spray Advisory** and **AI Crop Advisor** for any global location, while syncing **Mandi Market Prices** for Indian locations (`country === "IN"`).
- **Graceful Non-India Handling & Filter Coexistence:** Selecting international cities (e.g., `New York, US`) updates Weather & Crop Advisor normally while automatically switching the Homepage Mandi ticker (`All India (AGMARKNET)` badge) and Mandi Prices page (with a dismissible info banner) to All-India benchmark prices. Manual State, District, Commodity, or Market selections inside the Mandi tab are preserved and never overwritten unless a new Indian location is selected in the TopBar.
- **Cities, Towns, Villages & 6-Digit PIN Codes:** `LocationAutocomplete.tsx` uses a `300ms` debounce and `AbortController` race-condition protection against `/api/geocode`, combining:
  - OpenWeather Zip Geocoding (`/geo/1.0/zip?zip={pin},IN`) + reverse enrichment for 6-digit Indian PIN codes (e.g., `734001`, `800001`).
  - OpenWeather Direct Geocoding prioritized for `IN`.
  - **OpenStreetMap Nominatim** fallback (`countrycodes=in`) whenever OpenWeather returns fewer than 2 results, covering smaller Indian towns and villages.
- **3-Tier Location Detection:** Resolves location automatically in order: **Saved Profile / `localStorage`** → **Browser GPS + Reverse Geocode** → **Vercel IP Geolocation** (`/api/ip-location` reading `x-vercel-ip-*` headers, with `Siliguri, West Bengal` default on localhost). Also captures farm location directly during account signup (`/signup`).

### 3. Resilient Mandi Market Prices & Profit Estimator (`/api/mandi-prices`)
- **Mumbai Serverless Routing:** `vercel.json` pins serverless functions to `"regions": ["bom1"]` (Mumbai, India) for lower latency and higher reliability when contacting `api.data.gov.in`.
- **Hardened AGMARKNET Integration:** Queries AGMARKNET resource `9ef84268-d588-465a-a308-a864a43d0070` with browser-grade headers, an `8s` timeout + automatic retry, and a `15-minute` server-side response cache.
- **All 28 States + 8 Union Territories:** Alphabetically sorted State/UT dropdown (plus **All India**) powered by `src/lib/india-states.ts`, normalizing geocoder variants (e.g., `"NCT of Delhi"` → `"Delhi"`, `"Orissa"` → `"Odisha"`, `"Jammu & Kashmir"` → `"Jammu and Kashmir"`, `"Uttrakhand"` → `"Uttarakhand"`).
- **3-Level Smart Fallback:**
  1. **District / City Match:** Queries live AGMARKNET records for `state` + `district`.
  2. **State-Level Live Fallback:** Automatically falls back to live state-wide arrivals with a clear info banner when a specific district/town has no daily reporting.
  3. **Regional Indicative Dataset:** Serves curated indicative prices across **North, East, West, South, Central, and Northeast India** (`src/lib/mandi-fallback.ts`) with an amber status badge so the table, Recharts price chart, and **Profit Estimator** never render empty during API downtime.

### 4. AI Crop Advisor, Hyperlocal Weather & Multilingual Agronomist Chat
- **AI Crop Advisor (`/api/crop-advice` & `/api/crop-advisor`):** Evaluates soil N-P-K, pH, rainfall, temperature, soil type, and season (*Kharif / Rabi / Zaid*) alongside the user's synced region (`location.city, location.state`), rendering Recharts nutrient charts, top crop ROI cards, and a basal/top-dressing fertilizer schedule. Powered by `src/lib/gemini.ts` with retry and model fallback (`gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-4-hydrogen`).
- **Hyperlocal Weather & Spray Window (`/api/weather`):** Uses exact geocoded `lat` and `lon` for current conditions, 5-day forecasts, and **Good / Caution / Avoid** spray and irrigation recommendations.
- **Multilingual AI Agronomist Chat (`/api/chat` & `/api/chat-history`):** Supports **English (`en-IN`)**, **Hindi (`hi-IN`)**, and **Bengali (`bn-IN`)** with Web Speech API voice input, speech playback, Markdown tables, and persistent Supabase chat history.

### 5. Authentication, Security & Field-Ready UX (`/login`, `/signup`, `/api/profile`, `/api/scans`)
- **Supabase Auth & Next.js 16 Proxy:** Email/password authentication via `@supabase/ssr`, session refresh in `src/proxy.ts`, reactive client synchronization via `supabase.auth.onAuthStateChange`, silent `getSession()` token refresh on browser tab return (`visibilitychange`), `/auth/callback` verification route, and server-side user verification (`requireAuthenticatedUser`) across private user routes (`/api/profile`, `/api/scans`, `/api/chat-history`, `/api/chat`, `/api/analyze-leaf`, `/api/crop-advice`). Weather and Mandi public data feeds (`/api/weather`, `/api/mandi-prices`) load immediately on mount without stalling on auth hydration.
- **Cloud Persistence:** Stores farmer profile (`full_name`, `farm_name`, `farm_location`, preferred language, acreage, primary crop, crop stage, soil type), leaf scan history, and chat transcripts in Supabase PostgreSQL with RLS.
- **15-Minute Inactivity Auto-Logout (`InactivityGuard`):** Active exclusively for signed-in users on authenticated routes (strictly disabled on `/login`, `/signup`, `/auth`, `/forgot-password`, and when signed out). Uses timestamp-based tracking (`Date.now() - lastActivityAt`) resilient to background browser tab throttling, showing a 60-second countdown warning modal with a **Stay Logged In** action (`INACTIVITY_LIMIT_MS = 15 * 60 * 1000`). On timeout, signs out via Supabase, clears local session data, and redirects to `/login?reason=inactive` with an inactivity notice banner.
- **Class-Based Dark Mode & Natural Botanical Palette:** Warm parchment (`#F8F9F4` / `#FAFBF7`) light surfaces with sage-tinted borders (`border-emerald-900/10`) and deep forest-slate (`#0D1512` / `#131E1A`) dark surfaces with muted sage borders (`dark:border-emerald-400/15`). Toggled via **Sun / Moon** buttons in `TopBar.tsx` and auth pages, persisted in `localStorage` (`agrismart_theme_v1`) with an inline pre-paint script in `layout.tsx` to prevent flicker.
- **Botanical SVG Accents & Reduced-Motion Micro-Interactions:** Lightweight inline wheat stalk & sprouting leaf flourishes (`src/components/common/BotanicalAccents.tsx`) with `pointer-events-none`, centered botanical section dividers, organic leaf-inspired asymmetrical corner accents (`rounded-tl-2xl rounded-br-2xl`), slow CSS wind sway (`@keyframes botanical-sway`), silky hover lifts, and `prefers-reduced-motion` accessibility guards.
- **Live-Rotating Homepage Mandi Feed:** Auto-cycles through top regional crop prices every 4.5 seconds on the Dashboard **Top Market Price** card with a pulsing live indicator dot, Framer Motion slide/fade transitions, pause-on-hover, trend delta badge, and manual prev/next/dot controls.
- **Clickable Brand Navigation & Contextual `<BackButton />`:** Clicking the SmartAgri AI brand icon/title in the sidebar, TopBar, or auth pages returns home (`/dashboard` or `/`), while `<BackButton />` (`useRouter().back()` with `/dashboard` fallback and `?tab=` history sync) provides one-tap back navigation on inner views (`Leaf Scanner`, `Mandi Prices`, `Crop Advisor`, `AI Chat`, and `History & Profile`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js `16.5` (App Router + Turbopack), React `19`, TypeScript `6`, Tailwind CSS `v4`, Framer Motion, Lucide React, Recharts |
| **AI & Vision** | Google Gemini API (`@google/genai`) with automatic retry & multi-model fallback |
| **Geo, Weather & Market APIs** | OpenWeatherMap Weather/Forecast/Geo/Zip API, OpenStreetMap Nominatim API, India Open Government Data (`api.data.gov.in` AGMARKNET), Vercel Edge IP headers |
| **Auth & Database** | Supabase Auth & PostgreSQL (`@supabase/ssr`, `@supabase/supabase-js`), Row Level Security (RLS), `src/proxy.ts` |
| **Deployment** | Vercel (`bom1` Mumbai serverless region) |

---

## Project Structure

```text
SmartAgri/
├── .env.example                       # Safe placeholder environment variables template
├── vercel.json                        # Pins Vercel serverless execution to bom1 (Mumbai, India)
├── supabase/
│   └── schema.sql                     # PostgreSQL tables, grants, triggers, and RLS policies
└── src/
    ├── proxy.ts                       # Next.js 16 session refresh & auth route proxy
    ├── app/
    │   ├── page.tsx                   # Server auth redirect (/dashboard or /login)
    │   ├── login/page.tsx             # Email/password sign-in
    │   ├── signup/page.tsx            # Sign-up with all-India LocationAutocomplete capture
    │   ├── dashboard/page.tsx         # Authenticated farmer workspace entry
    │   ├── auth/callback/route.ts     # Supabase OAuth / email callback handler
    │   └── api/
    │       ├── analyze-leaf/route.ts  # Gemini Vision leaf & non-plant diagnostics
    │       ├── leaf-scan/route.ts     # Leaf scanner endpoint alias
    │       ├── crop-advice/route.ts   # Regional NPK & crop planner endpoint
    │       ├── crop-advisor/route.ts  # Crop advisor endpoint alias
    │       ├── chat/route.ts          # Location-aware multilingual agronomist chat
    │       ├── chat-history/route.ts  # Supabase chat persistence CRUD
    │       ├── geocode/route.ts       # All-India city, PIN (/zip), Nominatim & GPS reverse lookup
    │       ├── ip-location/route.ts   # Vercel IP geolocation fallback endpoint
    │       ├── mandi-prices/route.ts  # AGMARKNET 3-level fallback & 15-min cache endpoint
    │       ├── profile/route.ts       # Farmer profile GET/PUT route
    │       ├── scans/route.ts         # Leaf scan history CRUD route
    │       ├── status/route.ts        # API readiness health check
    │       └── weather/route.ts       # OpenWeatherMap current + 5-day forecast & advisories
    ├── components/
    │   ├── HomeClient.tsx             # Authenticated dashboard workspace coordinator
    │   ├── auth/InactivityGuard.tsx   # 15-min inactivity tracker + 60s countdown warning modal
    │   ├── common/ (BackButton.tsx, BotanicalAccents.tsx, LocationAutocomplete.tsx)
    │   ├── layout/ (AppShell.tsx, TopBar.tsx)
    │   ├── dashboard/ (DashboardView.tsx, WeatherForecastChart.tsx)
    │   ├── scanner/ (LeafScannerView.tsx, DiagnosisReportCard.tsx)
    │   ├── advisor/ (CropAdvisorView.tsx, SoilAndCropResults.tsx)
    │   ├── market/MarketPricesView.tsx
    │   ├── chat/AgronomistChatView.tsx
    │   └── history/HistoryProfileView.tsx
    ├── context/
    │   └── AppContext.tsx             # Global location, auth, cache, and cross-tab reactive sync
    └── lib/
        ├── auth-constants.ts          # Inactivity thresholds & public auth route checks
        ├── gemini.ts                  # Shared Gemini client + retry/fallback logic
        ├── i18n.ts                    # English, Hindi & Bengali UI dictionaries
        ├── india-states.ts            # 28 States + 8 UTs, state aliases & regional mapping
        ├── mandi-fallback.ts          # All-India 6-region curated mandi fallback catalog
        ├── sample-leaves.ts           # Sample leaf presets for quick scanner testing
        ├── types.ts                   # Shared TypeScript interfaces
        └── supabase/                  # client.ts, server.ts, config.ts, require-user.ts
```

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js 20+ LTS** (Next.js 16 + TypeScript 6) and **npm**
- A **Supabase** project ([supabase.com](https://supabase.com/))
- API keys from **Google AI Studio** ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)), **OpenWeatherMap** ([openweathermap.org/api](https://openweathermap.org/api)), and **data.gov.in** ([data.gov.in](https://data.gov.in/))

### 1. Clone & Install

```bash
git clone https://github.com/CodeSmithBS-404/SmartAgri.git
cd SmartAgri
npm install
```

### 2. Configure `.env.local`

Copy `.env.example` to `.env.local` (all `.env*.local` files are gitignored; never place real keys in `.env.example`):

```bash
cp .env.example .env.local
```

Populate `.env.local` with your credentials:

| Variable | Description | Placeholder |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API key for Vision, Crop Advisor & Chat | `your_gemini_api_key_here` |
| `OPENWEATHER_API_KEY` | OpenWeatherMap key for weather, forecasts, geocoding & PIN lookup | `your_openweather_api_key_here` |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://your-project-id.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable / anon key | `your_supabase_publishable_key_here` |
| `DATA_GOV_API_KEY` | `data.gov.in` API key for live AGMARKNET mandi prices | `your_data_gov_api_key_here` |

### 3. Configure Supabase Schema & Auth

1. Open **Supabase Dashboard → SQL Editor**.
2. Execute the contents of [`supabase/schema.sql`](supabase/schema.sql) to provision `public.profiles`, `public.scan_history`, `public.chat_messages`, RLS policies scoped to `auth.uid()`, and the signup profile trigger.
3. Under **Authentication → Providers**, ensure **Email** authentication is enabled.

### 4. Run Locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). On localhost (without Vercel IP headers), first-time location falls back to `Siliguri, West Bengal, IN` unless set during signup or via the Top Bar search / GPS detector.

### Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Deploying to Vercel

1. Push your repository to GitHub (`.env.local` stays excluded via `.gitignore`).
2. Import the repository in the [Vercel Dashboard](https://vercel.com/).
3. Configure all 5 variables from `.env.example` under **Project Settings → Environment Variables**.
4. In **Supabase Dashboard → Authentication → URL Configuration**, add your production domain to **Site URL** and **Redirect URLs** (e.g., `https://smart-agri-ai-ghost-70e5.vercel.app/auth/callback`).
5. Deploy — `vercel.json` automatically deploys functions to the `bom1` (Mumbai, India) region alongside Next.js 16 `src/proxy.ts` routing.

---

## Author & License

**Author:** **Bikram Singh** ([@CodeSmithBS-404](https://github.com/CodeSmithBS-404))

Distributed under the **MIT License**.

```text
MIT License

Copyright (c) 2026 Bikram Singh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

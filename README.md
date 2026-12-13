# 🌱 SmartAgri AI

**Precision Farming Co-Pilot — Multilingual AI Leaf Diagnostics, Real-Time Weather & Spray Telemetry, Live Mandi Profit Analytics, and Cold Storage Locator.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=flat-square&logo=googlegemini)](https://ai.google.dev/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media-3448C5?style=flat-square&logo=cloudinary)](https://cloudinary.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-Maps-199900?style=flat-square&logo=leaflet)](https://leafletjs.com/)

---

## Live Preview & Screenshots

- **Live Deployment:** _Add your Vercel production URL here_
- **Light Mode & Dark Mode Previews:**

| Light Mode (Pearl Luminous Glass) | Dark Mode (Obsidian Emerald Glass) |
| :---: | :---: |
| ![SmartAgri AI Light Mode Placeholder](docs/screenshots/dashboard-light.png) | ![SmartAgri AI Dark Mode Placeholder](docs/screenshots/dashboard-dark.png) |

---

## Key Features

### 1. Interactive Precision Dashboard
- **Luminous Dual-Theme Glass UI:** Apple / ColorOS-inspired specular frosted glass (`backdrop-blur-2xl backdrop-saturate-[180%]`), frosted sage-pearl desktop sidebar, spring-eased transitions, drifting ambient orbs, and GPU-composited swaying paddy/wheat margin graphics (`prefers-reduced-motion` aware).
- **Equal-Height Domain KPI Cards:**
  - **Soil Health Score** with N / P / K status badges.
  - **24h Rain Risk** with circular rain gauge, humidity, and wind speed pills.
  - **Live Multilingual Active Crop Stage** synced via `AppContext` & persisted per farm (`localStorage` + Supabase profile), featuring a React Portal crop/stage/sowing-date switcher modal with live progress calculation and weather suitability indicator.
  - **Top Mandi Prices** ticker with prominent commodity typography, trend sparkline, and synced `qtl / kg` toggle.
- **Expanded Spray & Field Window:** 4 field-readiness advisories (*Pesticide / Foliar Spray* with auto-computed **Next Best Window**, *Irrigation & `ET₀` Water Balance*, *Wind Drift & Dew Point*, *Fertilizer & Field Access*) paired with a horizontally scrollable **24-Hour Spray Timeline** (`Now` through `+21h` in 3-hour cards).
- **7-Day Weather & Spray Suitability:** Powered by **Open-Meteo** (7-day daily + 48-hour hourly telemetry) and **OpenWeatherMap** (current conditions/naming fallback), featuring `Overview | Spray Focus | Temp & Rain` views, Recharts composed visualization, scrollable 7-day forecast cards, and an expanded daily action strip.
- **Pest & Disease Risk Radar + Smart Daily Field Checklist:** Live crop- and weather-linked outbreak scoring for 7 major crops (*Wheat, Rice/Paddy, Potato, Tomato, Mustard, Maize, Tea*), expandable prevention tips, latest leaf scan preview, and an interactive daily field checklist with custom tasks.

### 2. AI Leaf Disease Scanner
- **Live Camera & Upload:** WebRTC live viewfinder (`getUserMedia`) across desktop webcams and mobile cameras with automatic hardware/permission detection, drag-and-drop upload, and mobile camera capture.
- **Bioluminescent Wave Scan Animation:** Sweeping emerald-to-cyan SVG wave beam, concentric pulse ripples, and 3-stage live telemetry pill during Gemini Vision analysis.
- **Pre-Scan Quality & Context Hints:** Instant client-side `<canvas>` brightness/sharpness check (`Good Clarity`, `Low Light`, `Slightly Blurry`) plus optional Crop Hint (`Auto-Detect`, `Rice`, `Potato`, `Tomato`, `Wheat`, `Mustard`) and Affected Part (`Leaf`, `Stem`, `Fruit`) chips.
- **Actionable Diagnosis Reports:** Visual **Affected Severity Gauge**, **Organic vs. Chemical** segmented treatment tabs (with dosage & safety caution), **"Compare with Last Scan"** side-by-side view against history, **WhatsApp Share**, **Copy Plan**, and **Save Summary** (`.txt` download).
- **Cloud Persistence:** Automatically uploads scanned leaf photos to **Cloudinary** (`smartagri/leaf-scans`) and stores reports in **Supabase PostgreSQL** (`scan_history`).

### 3. Mandi Market Prices & Profit Calculator
- **Live AGMARKNET Wholesale Feed:** Real-time Indian mandi commodity prices via `data.gov.in` with State, District, Commodity, and Market filters plus 7-day / cross-market Recharts price charts.
- **Instant `₹ / Quintal` & `₹ / Kg` Switcher:** Exact `1 Quintal = 100 kg` conversion across table rates, charts, and calculator inputs, synced with the Dashboard's Top Mandi card, plus `Est. Transport & Mandi Cost (₹)`.
- **Smart Profit Suggestions:** Live **Best Mandi Arbitrage Alert**, **Break-Even Selling Price** (`₹/qtl` & `₹/kg`), **Sell Now vs. Cold Storage Hold** guidance (with one-tap navigation to Cold Storage), and **Margin Health** diagnostics.

### 4. Post-Harvest & Cold Storage Locator
- **"Sell Now vs. Store" AI Advisor:** Gemini-powered hold/sell verdict, net profit estimator accounting for storage rent and shrinkage, ideal temperature/humidity ranges, and government scheme quick guide (*MIDH, AIF, PMKSY, e-NAM*).
- **Interactive Cold Storage Minimap:** Dynamic **Leaflet** map (`ssr: false`) with automatic Live GPS lock (`watchPosition`), draggable user pin, regional **Quick City Chips**, city/mandi search, selectable radius (`50 km | 75 km | 100 km`), and facility status badges powered by **Ola Maps** (optional Tier 1) with **Overpass + Nominatim** fallback.

### 5. Precision Crop Advisor & Multilingual AI Agronomist
- **NPK & Crop Planner:** Interactive soil NPK, pH, rainfall, temperature, and season controls generating top 3 recommended crops, expected yield/ROI, and fertilizer schedules.
- **Multilingual AI Chat & Instant Translation:** Voice-enabled agronomy chat synced to Supabase (`chat_messages`) with instant per-message batch translation (`/api/translate`) and full UI localization across **English (`en`)**, **Hindi (`hi`)**, and **Bengali (`bn`)**.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js 16.5 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide React |
| **AI & Vision** | Google Gemini API (`@google/genai`) |
| **Auth & Database** | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL with Row-Level Security |
| **Media & Charts** | Cloudinary (`cloudinary`), `next/image`, Recharts |
| **Maps & Agronomy Data** | Leaflet & React-Leaflet, Ola Maps Places API, OpenStreetMap Overpass/Nominatim, Open-Meteo, OpenWeatherMap, AGMARKNET (`data.gov.in`) |

---

## Project Structure

```text
src/
├── app/
│   ├── api/                  # Route handlers (analyze-leaf, chat, cold-storage, crop-advisor, mandi-prices, market-advice, scans, translate, weather, etc.)
│   ├── auth/callback/        # Supabase OAuth/email verification callback
│   ├── dashboard/            # Main authenticated workspace route
│   ├── login/ & signup/      # Responsive auth pages with theme/autofill parity
│   ├── globals.css           # Luminous glass utilities, spring tokens & GPU motion keyframes
│   └── layout.tsx            # Root typography (Plus Jakarta Sans, Noto Sans Devanagari & Bengali) & viewport config
├── components/
│   ├── advisor/              # Soil NPK inputs, fertilizer charts & crop recommendations
│   ├── auth/                 # AuthSplitShell & InactivityGuard
│   ├── chat/                 # Voice-enabled multilingual AgronomistChatView
│   ├── common/               # AgriMotionBackground, BotanicalAccents, LocationAutocomplete, LanguageSwitcher
│   ├── dashboard/            # DashboardView, ActiveCropStageCard, SprayFieldWindow, WeatherForecastChart, PestRadarAndTasks
│   ├── history/              # Farm profile editor & saved scan archive
│   ├── layout/               # AppShell (collapsible glass sidebar, mobile dock, toast notifications) & TopBar
│   ├── market/               # MarketPricesView (qtl/kg switcher, profit calculator, smart suggestions)
│   ├── scanner/              # LeafScannerView (wave scan, quality check, WebRTC camera) & DiagnosisReportCard
│   └── storage/              # PostHarvestStorageView & Leaflet ColdStorageMap
├── context/
│   └── AppContext.tsx        # Unified state for location, weather, activeCrop, mandi, scans, chat, theme & language
└── lib/
    ├── supabase/             # Browser, server & auth helper clients
    ├── cloudinary.ts         # Cloudinary upload helpers (smartagri/leaf-scans)
    ├── crop-stages.ts        # Growth stage metrics & weather fit calculations
    ├── pest-radar.ts         # Crop pest/disease threat & daily task engine
    ├── translations.ts       # Full EN / HI / BN localization dictionaries
    └── types.ts              # Shared TypeScript domain interfaces
supabase/
└── schema.sql                # PostgreSQL tables & RLS policies (profiles, scan_history, chat_messages)
```

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure your keys (keep `.env.local` untracked):

| Variable | Status | Purpose | Where to Obtain |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Required** | AI Leaf Scanner, Crop Advisor, Market Advice, Chat & Translation | [Google AI Studio](https://aistudio.google.com/apikey) |
| `NEXT_PUBLIC_SUPABASE_URL` | **Required** | Supabase project URL for Auth & PostgreSQL | Supabase Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Required** | Supabase public anon/publishable key | Supabase Dashboard → Project Settings → API |
| `CLOUDINARY_CLOUD_NAME` | **Required** (for cloud scan storage) | Cloudinary cloud identifier for `smartagri/leaf-scans` | Cloudinary Console → API Keys |
| `CLOUDINARY_API_KEY` | **Required** (for cloud scan storage) | Cloudinary upload API key | Cloudinary Console → API Keys |
| `CLOUDINARY_API_SECRET` | **Required** (for cloud scan storage) | Cloudinary upload secret | Cloudinary Console → API Keys |
| `OPENWEATHER_API_KEY` | Recommended | Live current weather & city resolution (falls back to Open-Meteo) | [OpenWeatherMap](https://openweathermap.org/api) |
| `DATA_GOV_API_KEY` | Recommended | Live AGMARKNET Indian mandi commodity rates | [Open Government Data India](https://data.gov.in) |
| `OLA_MAPS_API_KEY` | Optional | Primary cold storage & city geocoding (falls back to Overpass & Nominatim) | [Ola Maps](https://maps.olakrutrim.com) |

---

## Getting Started (Local Development)

1. **Clone the repository and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd SmartAgri
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in the placeholder values inside `.env.local`.

3. **Initialize the Supabase PostgreSQL schema:**
   - Open your Supabase Dashboard → **SQL Editor**.
   - Paste and execute the contents of [`supabase/schema.sql`](supabase/schema.sql) to create `public.profiles`, `public.scan_history`, `public.chat_messages`, and Row-Level Security (RLS) policies.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Run lint & production build checks:**
   ```bash
   npm run lint && npm run build
   ```

---

## Deploying to Vercel

1. Push your repository to GitHub (confirm `.env.local` is ignored by Git).
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Add every variable from `.env.example` under **Project Settings → Environment Variables**.
4. In Supabase Auth settings, add your Vercel production domain and `/auth/callback` redirect URL.
5. Deploy — Vercel automatically builds and serves Next.js App Router pages and serverless API routes.

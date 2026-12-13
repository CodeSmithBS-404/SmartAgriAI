# SmartAgri AI — Precision Agriculture Co-Pilot

> **Multilingual smart-farming platform uniting Gemini Vision leaf diagnostics, live WebRTC camera capture, Cloudinary + PostgreSQL scan archiving, interactive Cold Storage mapping, real-time OpenWeatherMap advisories, and AGMARKNET mandi analytics.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-064E3B?style=for-the-badge&logo=vercel&logoColor=white)](https://smart-agri-ai-ghost-70e5.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=000000)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_Postgres-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-Vision_&_Chat-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media_Storage-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-Interactive_Maps-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)

---

## Live App & Screenshots

- **Live Deployment:** [https://smart-agri-ai-ghost-70e5.vercel.app](https://smart-agri-ai-ghost-70e5.vercel.app)
- **Light Mode (Botanical Daylight Glass):** _Add desktop & mobile screenshot here_
- **Dark Mode (Obsidian Emerald Glass):** _Add desktop & mobile screenshot here_

---

## Key Features

### 1. Live Multilingual Active Crop Stage (`ActiveCropStageCard` + `crop-stages.ts`)
- **Interactive Crop & Stage Switcher:** Change your active crop (`Wheat`, `Rice / Paddy`, `Potato`, `Tomato`, `Mustard`, `Maize`, `Tea`), growth stage (`Sowing` through `Harvest Ready`), or sowing date from a thumb-friendly mobile bottom sheet / desktop dialog, or tap **Advance Stage** with instant toast confirmation.
- **Auto-Calculated Lifecycle & Weather Cues:** Live-computes **Day X of Y**, **Progress %**, **Est. Days to Harvest**, stage-specific **Next Action** advice, and a live weather suitability badge synced with `localStorage` and Supabase `profiles` across **English (`en`)**, **Hindi (`hi`)**, and **Bengali (`bn`)**.

### 2. AI Leaf Disease Scanner (`/api/analyze-leaf` & `/api/leaf-scan`)
- **Live WebRTC Camera Capture (`getUserMedia`):** Works across Windows PCs, laptops, and mobile browsers with safe fallback constraints (`OverconstrainedError` recovery), multi-camera switching (`enumerateDevices`), hardware/permission detection, disabled button notice when unavailable or denied, and instant webcam track release on capture or close.
- **Circular Dot-Matrix AI Scan & Liquid Glass Controls:** Concentric emerald/teal neural dot-ring animation with progressive status HUD (*Mapping leaf cells → Detecting patterns → Finalizing diagnosis*) and iOS-style frosted-glass pill buttons.
- **Gemini Vision Diagnostics:** Client-side canvas compression (`< 480 KB`), non-plant object guard, animated confidence bar, severity badges (`Healthy`, `Mild`, `Moderate`, `Severe`), and segmented tabs for **Diagnosis**, **Immediate Treatment** (Organic & Chemical with dosage caution), and **Prevention Tips**, plus **Share Report** & **Copy Treatment Plan**.
- **Cloudinary + PostgreSQL Scan History:** Automatically uploads plant leaf photos to Cloudinary (`smartagri/leaf-scans`) and stores `secure_url`, crop/disease diagnosis, severity, confidence, and treatment plans in Supabase PostgreSQL (`public.scan_history`), with **All / Healthy / Needs Attention** filter chips, full report reload, and delete support.

### 3. Cold Storage & Post-Harvest Locator (`/api/cold-storage` & `/api/market-advice`)
- **Interactive Leaflet Minimap:** Loads immediately with strict live GPS (`watchPosition` accuracy lock), hides raw coordinates from UI, supports draggable/tap-to-adjust farm pins, and applies a clean dark-themed basemap & frosted popups in Dark Mode.
- **City / Mandi Search & Quick Hubs:** Search any city or mandi (e.g., `Patna`, `Siliguri`, `Kolkata`) via Ola Maps Geocode (optional) with OpenWeather + OpenStreetMap Nominatim fallback, one-tap **Quick Hub** chips, and adjustable search radius (`50 km` | `75 km` | `100 km`).
- **Two-Tier Facility Discovery:** Queries Ola Maps Places API when `OLA_MAPS_API_KEY` is configured and falls back to OpenStreetMap Overpass + Nominatim, displaying color-coded operational status badges and Google Maps directions.
- **Sell Now vs. Store AI & Net Profit Calculator:** Compares immediate sale vs. 30–60 day cold storage net returns, ranks top state mandis after transport cost, and outlines **MIDH**, **AIF**, **PMKSY**, and **e-NAM** schemes.

### 4. AI Crop Advisor & Multilingual Agronomist Chat
- **Precision Crop & Soil Advisor (`/api/crop-advice`):** Evaluates soil N-P-K, pH, rainfall, temperature, soil type, and season (*Kharif / Rabi / Zaid*) with Recharts nutrient visuals and fertilizer schedules.
- **AI Agronomist Chat (`/api/chat`, `/api/chat-history`, `/api/translate`):** Persistent Supabase chat with Web Speech API voice input/output and one-click batch conversation translation across **English**, **Hindi (हिन्दी)**, and **Bengali (বাংলা)**.

### 5. Live Weather & AGMARKNET Mandi Prices
- **Hyperlocal Weather (`/api/weather`):** 5-day OpenWeatherMap forecast and real-time **Good / Caution / Avoid** spray & irrigation suitability advisories.
- **AGMARKNET Mandi Prices (`/api/mandi-prices`):** Streams wholesale rates across all **28 States and 8 Union Territories** from `data.gov.in` with regional fallback data and a Profit Estimator.

### 6. Multilingual, Dual-Theme & High-Speed UX
- **3 Full Locales:** Centralized `src/lib/translations.ts` supporting **English (`en`)**, **Hindi (`hi`)**, and **Bengali (`bn`)** across UI labels, AI prompts, and chat translation.
- **Botanical Daylight Glass & Obsidian Emerald Glass:** Translucent frosted-glass cards, rotating Sun/Moon toggle, springy active-pill nav indicators, glassmorphic toast notifications, dark/light autofill CSS parity, and `prefers-reduced-motion` accessibility support.
- **Security & Auth:** Supabase email/password auth, `src/proxy.ts` session handling, Row Level Security (RLS), and a 15-minute inactivity auto-logout guard.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js `16.5` (App Router + Turbopack), React `19`, TypeScript `6`, Tailwind CSS `v4`, Framer Motion, Lucide React, Recharts |
| **AI & Translation** | Google Gemini API (`@google/genai`) with automatic retry & model fallback |
| **Media Storage** | Cloudinary (`cloudinary` v2 SDK, `smartagri/leaf-scans`) |
| **Maps & Geolocation** | Leaflet, React-Leaflet, Ola Maps Places/Geocode (optional), OpenStreetMap Overpass & Nominatim |
| **Weather & Market Data** | OpenWeatherMap API, India Open Government Data (`api.data.gov.in` AGMARKNET), Vercel Edge IP headers |
| **Auth & Database** | Supabase Auth & PostgreSQL (`@supabase/ssr`, `@supabase/supabase-js`) with Row Level Security |

---

## Folder Structure

```text
SmartAgri/
├── .env.example                       # Placeholder environment variables reference
├── next.config.ts                     # Next.js config (Cloudinary remote image pattern)
├── vercel.json                        # Pins serverless execution to bom1 (Mumbai, India)
├── supabase/
│   └── schema.sql                     # PostgreSQL tables (profiles, scan_history, chat_messages) & RLS
└── src/
    ├── proxy.ts                       # Next.js 16 session refresh & auth route proxy
    ├── app/
    │   ├── globals.css                # Light/Dark glass tokens, autofill fix, dot-scan & Leaflet dark styles
    │   ├── layout.tsx                 # Fonts (Plus Jakarta Sans, Noto Devanagari/Bengali) & viewport config
    │   ├── login/page.tsx             # Split-screen / mobile glassmorphic sign-in
    │   ├── signup/page.tsx            # Account registration with farm location autocomplete
    │   ├── dashboard/page.tsx         # Authenticated farmer workspace
    │   └── api/                       # analyze-leaf, leaf-scan, scans, cold-storage, market-advice,
    │                                  # crop-advice, chat, chat-history, translate, geocode, weather, mandi-prices
    ├── components/
    │   ├── auth/                      # AuthSplitShell.tsx, InactivityGuard.tsx
    │   ├── common/                    # BackButton, BotanicalAccents, LanguageSwitcher, LocationAutocomplete, TranslateResultBanner
    │   ├── dashboard/                 # DashboardView.tsx, ActiveCropStageCard.tsx, WeatherForecastChart.tsx
    │   ├── layout/                    # AppShell.tsx (floating glass dock + toasts), TopBar.tsx
    │   ├── scanner/                   # LeafScannerView.tsx, CameraCaptureModal.tsx, DiagnosisReportCard.tsx
    │   ├── storage/                   # PostHarvestStorageView.tsx, ColdStorageMap.tsx
    │   ├── advisor/                   # CropAdvisorView.tsx, SoilAndCropResults.tsx
    │   ├── market/                    # MarketPricesView.tsx
    │   ├── chat/                      # AgronomistChatView.tsx
    │   └── history/                   # HistoryProfileView.tsx
    ├── context/
    │   └── AppContext.tsx             # Global location, active crop, theme, language, auth, scans & toast state
    └── lib/
        ├── cloudinary.ts              # Cloudinary uploader for smartagri/leaf-scans
        ├── cloudinary-url.ts          # Automatic f_auto,q_auto,w_600 delivery optimizer
        ├── crop-stages.ts             # Crop lifecycle durations, progress calculation & weather fit
        ├── translations.ts            # Centralized EN / HI / BN localization dictionary
        ├── language.ts                # Gemini native-script prompt enforcement & severity/verdict labels
        ├── gemini.ts                  # Gemini client with model fallback
        └── supabase/                  # client.ts, server.ts, config.ts, require-user.ts
```

---

## Environment Variables Reference

Copy `.env.example` to `.env.local` and supply your own keys (`.env*.local` is gitignored):

| Variable | Required? | Description & Where to Obtain | Example Placeholder |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Required** | Google Gemini API key for Vision, Crop Advisor, Market Advice, Chat & Translation ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) | `your_gemini_api_key_here` |
| `OPENWEATHER_API_KEY` | **Required** | OpenWeatherMap key for live weather, 5-day forecast, geocoding & PIN lookup ([openweathermap.org/api](https://openweathermap.org/api)) | `your_openweather_api_key_here` |
| `NEXT_PUBLIC_SUPABASE_URL` | **Required** | Supabase project URL (*Supabase Dashboard → Project Settings → API*) | `https://your-project-id.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Required** | Supabase publishable / anon key (*Supabase Dashboard → Project Settings → API*) | `your_supabase_publishable_key_here` |
| `DATA_GOV_API_KEY` | **Required** | `data.gov.in` API key for live AGMARKNET mandi commodity prices ([data.gov.in](https://data.gov.in)) | `your_data_gov_api_key_here` |
| `OLA_MAPS_API_KEY` | Optional | Enables Tier 1 Ola Maps Places & Geocode search in Cold Storage Finder; falls back to Overpass/Nominatim ([maps.olakrutrim.com](https://maps.olakrutrim.com)) | `your_ola_maps_api_key_here` |
| `CLOUDINARY_CLOUD_NAME` | Optional* | Cloudinary cloud name for storing leaf photos in `smartagri/leaf-scans` (*Cloudinary Console → API Keys*) | `your_cloudinary_cloud_name` |
| `CLOUDINARY_API_KEY` | Optional* | Cloudinary API key for server-side uploads (*Cloudinary Console → API Keys*) | `your_cloudinary_api_key` |
| `CLOUDINARY_API_SECRET` | Optional* | Cloudinary API secret for signed uploads (*Cloudinary Console → API Keys*) | `your_cloudinary_api_secret` |

_\*Without Cloudinary credentials, Leaf Scanner falls back to storing compressed JPEG data URLs in PostgreSQL._

---

## Getting Started

### 1. Install Dependencies

```bash
git clone https://github.com/CodeSmithBS-404/SmartAgri.git
cd SmartAgri
npm install
```

### 2. Configure Environment & Supabase Schema

```bash
cp .env.example .env.local
```

1. Fill in `.env.local` using the table above.
2. Open **Supabase Dashboard → SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) to create `public.profiles`, `public.scan_history`, `public.chat_messages`, RLS policies, and the user signup trigger.
3. Ensure **Email** authentication is enabled under **Authentication → Providers**.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Lint & Production Build

```bash
npm run lint
npm run build
```

---

## Deploying to Vercel

1. Push the repository to GitHub (keep `.env.local` untracked).
2. Import the project in [Vercel](https://vercel.com/) and add the environment variables from `.env.example` under **Project Settings → Environment Variables**.
3. In **Supabase Dashboard → Authentication → URL Configuration**, add your Vercel deployment URL to **Site URL** and `<your-domain>/auth/callback` to **Redirect URLs**.
4. Deploy — `vercel.json` pins serverless routes to `bom1` (Mumbai, India) for low-latency India API access.

---

## Author & License

**Author:** **Bikram Singh** ([@CodeSmithBS-404](https://github.com/CodeSmithBS-404))  
Licensed under the **MIT License**.

# AgriSmart AI — Smart Agriculture Assistant

> **Precision farming co-pilot combining Gemini AI diagnostics, hyperlocal OpenWeatherMap field advisories, live AGMARKNET mandi prices, and Supabase cloud persistence.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_Postgres-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-AI_Vision_&_Chat-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

---

## Overview & Problem Statement

Smallholder farmers and field agronomists frequently make high-stakes decisions—when to spray fungicides, how to adjust soil nutrients, which crop maximizes seasonal ROI, and when to sell at the local mandi—with fragmented tools and delayed guidance.

**AgriSmart AI** unifies real-time field intelligence into a single mobile-first web application:
- Diagnoses leaf diseases and pest stress directly from field photos via **Gemini Vision**.
- Turns live **OpenWeatherMap** conditions into immediate **Safe to Spray / Avoid Spraying / Irrigation** recommendations.
- Streams real wholesale commodity rates from India's official **AGMARKNET (`data.gov.in`)** dataset into an interactive **Profit Calculator**.
- Persists every farmer's profile, scan history, and multilingual chat transcript securely in **Supabase PostgreSQL** with Row Level Security (RLS).

---

## Key Features

- **AI Leaf Disease Scanner (`/api/analyze-leaf`):**
  - Camera-first mobile capture (`capture="environment"`) alongside desktop drag-and-drop image upload and one-click sample crop leaves.
  - Animated scanning laser overlay, confidence meter, color-coded severity badges (`Low`, `Moderate`, `Critical`), visual symptom breakdown, and tabbed **Organic Treatment**, **Chemical Treatment** (with dosage cautions), and **Prevention Steps**.
  - Save diagnoses to Supabase `scan_history`, copy the treatment plan, send follow-ups directly to AI Chat, or share formatted reports via **One-Tap WhatsApp Share**.

- **AI Crop Advisor (`/api/crop-advice` & `/api/crop-advisor`):**
  - Interactive sliders and one-click soil presets (*Alluvial Loam*, *Acidic Clay*, *Low-Nitrogen Sandy*) for N-P-K, soil pH, rainfall, temperature, soil type, and cropping season (*Kharif / Rabi / Zaid*).
  - Renders a Recharts NPK-vs-optimal comparison chart, top 3 recommended crops with estimated yield/ROI, and a basal + top-dressing fertilizer timeline.
  - Powered by a shared Gemini helper (`src/lib/gemini.ts`) with automatic 1-second retry and multi-model fallback (`gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-4-hydrogen`) on transient `503`/`429` spikes.

- **Live Mandi Market Prices & Profit Calculator (`/api/mandi-prices`):**
  - Fetches daily wholesale commodity prices (`min_price`, `max_price`, `modal_price`) from India's `data.gov.in` AGMARKNET dataset (resource `9ef84268-d588-465a-a308-a864a43d0070`) with `state`, `commodity`, and `market` filters.
  - Auto-loads on tab switch with a 5-minute TTL cache and `AbortController` cleanup, plots arrival-date / market price charts (Recharts), and auto-populates the acreage **Profit Estimator** with the selected crop's latest modal price.

- **Hyperlocal Weather & Spray Window (`/api/weather`):**
  - Auto-detects location via browser GPS (`navigator.geolocation`) with automatic fallback to the user's saved city (defaulting to `Siliguri`).
  - Queries OpenWeatherMap `/data/2.5/weather` and `/data/2.5/forecast` (`units=metric`) to render a 5-day forecast chart plus an actionable **Spray & Field Window** card (**Safe to Spray**, **Avoid Spraying**, and **Irrigation Advisory**).

- **Multilingual AI Agronomist Chat (`/api/chat` & `/api/chat-history`):**
  - Supports **English (`en-IN`)**, **Hindi (`hi-IN`)**, and **Bengali (`bn-IN`)** across both UI translations and AI responses.
  - Includes Web Speech API **Microphone** voice input, `window.speechSynthesis` **Read Aloud** playback, Markdown & table formatting, quick-start chips, and persistent Supabase conversation history.

- **Mobile-First & Field-Ready UX:**
  - High-contrast sunlight-readable agritech palette (`#064E3B`, `#10B981`, `#D97706`, `#F8FAFC`), shimmering skeleton loaders, top-right toast notifications, collapsible desktop sidebar, sticky 5-tab mobile bottom bar (`Home`, `Scanner`, `Mandi`, `AI Chat`, `Profile`), and a live offline detection banner.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, Web Speech API |
| **Backend & APIs** | Next.js Route Handlers (`/api/weather`, `/api/analyze-leaf`, `/api/crop-advice`, `/api/chat`, `/api/mandi-prices`, `/api/profile`, `/api/scans`, `/api/chat-history`, `/api/status`), OpenWeatherMap REST API, India `data.gov.in` AGMARKNET API |
| **Database & Auth** | Supabase PostgreSQL, Supabase Email/Password Auth, `@supabase/ssr` (`createServerClient` + Next.js 16 `src/proxy.ts` session proxy), Row Level Security (RLS) |
| **AI Engine** | Google Gemini API (`@google/genai`) with automatic retry & fallback (`gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-4-hydrogen`) |
| **Deployment** | Vercel (Serverless Route Handlers + Edge/Node Proxy) |

---

## Architecture & Routes

- **Pages:** `/login`, `/signup`, `/dashboard` (`/` redirects based on server-verified auth state via `src/proxy.ts` and `src/app/page.tsx`), and `/auth/callback`.
- **Authenticated API Routes:**
  - `GET /api/weather` — Live current conditions & 5-day forecast by `lat`/`lon` or `q` (city).
  - `POST /api/analyze-leaf` — Gemini Vision leaf disease & pest diagnosis.
  - `POST /api/crop-advice` (alias `/api/crop-advisor`) — Precision NPK & crop planning via Gemini.
  - `POST /api/chat` — Multilingual AI Agronomist completions.
  - `GET /api/mandi-prices` — Live AGMARKNET wholesale commodity prices.
  - `GET | PUT /api/profile`, `GET | POST | DELETE /api/scans`, `GET | POST | DELETE /api/chat-history` — Server-verified Supabase CRUD routes.
  - `GET /api/status` — Environment readiness check.

---

## Getting Started (Local Setup)

### Prerequisites
- **Node.js 18+** (Node 20/22 LTS recommended) and **npm**
- A **Supabase** project ([supabase.com](https://supabase.com/))
- API keys for **Google Gemini** ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)), **OpenWeatherMap** ([openweathermap.org/api](https://openweathermap.org/api)), and **data.gov.in** ([data.gov.in](https://data.gov.in/))

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/CodeSmithBS-404/SmartAgri.git
   cd SmartAgri
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

   | Variable | Description | Example / Placeholder |
   | :--- | :--- | :--- |
   | `GEMINI_API_KEY` | Google Gemini API key for Vision, Crop Advisor & Chat | `your_gemini_api_key_here` |
   | `OPENWEATHER_API_KEY` | OpenWeatherMap API key for current & 5-day forecasts | `your_openweather_api_key_here` |
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://your-project-id.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable / anon client key | `your_supabase_publishable_key_here` |
   | `DATA_GOV_API_KEY` | `data.gov.in` API key for AGMARKNET mandi prices | `your_data_gov_api_key_here` |

4. **Set up the Supabase database** (see [Database Setup](#database-setup) below).

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Database Setup

1. Open your **Supabase Dashboard → SQL Editor**.
2. Paste and execute the full contents of [`supabase/schema.sql`](supabase/schema.sql). This creates:
   - `public.profiles` (farmer name, farm name, location, preferred language, acreage, crop stage, soil type)
   - `public.scan_history` (crop, disease, confidence, severity, symptoms, treatment JSON, image data URL)
   - `public.chat_messages` (persistent user & assistant chat history)
   - Explicit `authenticated` role grants, strict **Row Level Security (RLS)** policies scoped to `auth.uid()`, and the `on_auth_user_created` trigger.
3. Under **Authentication → Providers**, ensure **Email** sign-in is enabled.

---

## Deployment (Vercel)

1. Push the repository to GitHub (`.env.local` is excluded via `.gitignore`).
2. Import `CodeSmithBS-404/SmartAgri` in the [Vercel Dashboard](https://vercel.com/).
3. Add all 5 environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. In **Supabase Dashboard → Authentication → URL Configuration**, add your production Vercel domain to **Site URL** and **Redirect URLs** (e.g., `https://your-app.vercel.app/auth/callback`).
5. Deploy — Vercel automatically builds (`npm run build`) and runs the Next.js 16 route handlers and `src/proxy.ts` session middleware.

---

## Author & License

**Author:** **Bikram Singh** ([@CodeSmithBS-404](https://github.com/CodeSmithBS-404))

### License

Distributed under the **MIT License**:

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

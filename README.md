# AgriSmart AI — Production Smart Agriculture Assistant

**AgriSmart AI** is a full-stack precision agriculture web application built with Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Supabase Auth & PostgreSQL, Google Gemini (`@google/genai`), and OpenWeatherMap.

## Key Features
- **Strict Supabase Authentication:** Email + Password registration and login (`/login`, `/signup`), server-side session refresh & route protection (`src/proxy.ts` + server `supabase.auth.getUser()`), and instant Sign Out.
- **Supabase PostgreSQL Persistence (with RLS):** Stores `profiles`, `scan_history`, and `chat_messages` per authenticated user with strict Row Level Security policies.
- **Live Weather & Spray Suitability (`/api/weather`):** Calls OpenWeatherMap `weather` and `forecast` (`units=metric`) via city search or browser GPS coordinates.
- **AI Leaf & Pest Disease Scanner (`/api/analyze-leaf`):** Real Gemini Vision image diagnosis with confidence, severity, symptoms, and Organic/Chemical/Prevention treatment plans saved to `scan_history`.
- **Precision Crop & Soil Advisor (`/api/crop-advice`):** Live Gemini agronomic recommendations, NPK vs. optimal range chart, and fertilizer timelines.
- **Voice-Enabled Multilingual AI Agronomist (`/api/chat`):** Real Gemini chat with Web Speech API voice input & text-to-speech in English, Hindi, and Bengali, persisted in `chat_messages`.
- **Mandi Market Prices & Profit Calculator (`/api/mandi-prices`):** Live AGMARKNET (`data.gov.in`) wholesale mandi prices with state/commodity/market filters, price range chart, and auto-populated profit estimator.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure `.env.local`:**
   Copy `.env.example` to `.env.local` and fill in all 4 required keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   OPENWEATHER_API_KEY=your_openweather_api_key
   DATA_GOV_API_KEY=your_data_gov_in_api_key
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_or_anon_key
   ```

3. **Create Supabase Tables & RLS Policies:**
   - Open your Supabase Dashboard → **SQL Editor**.
   - Paste and run [`supabase/schema.sql`](supabase/schema.sql).
   - Ensure **Email** auth provider is enabled under **Authentication → Providers**.

4. **Run locally or build for production:**
   ```bash
   npm run dev
   ```
   ```bash
   npm run build
   npm start
   ```

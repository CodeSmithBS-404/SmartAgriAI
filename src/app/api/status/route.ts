import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  return NextResponse.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    openWeatherConfigured: Boolean(process.env.OPENWEATHER_API_KEY?.trim()),
    supabaseConfigured: isSupabaseConfigured(),
    dataGovConfigured: Boolean(process.env.DATA_GOV_API_KEY?.trim()),
  });
}

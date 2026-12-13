import { NextRequest, NextResponse } from "next/server";
import type {
  Language,
  SpraySuitability,
  WeatherForecastDay,
  WeatherResponse,
} from "@/lib/types";

interface OWMCurrentResponse {
  name: string;
  sys?: { country?: string };
  main: { temp: number; feels_like: number; humidity: number };
  wind?: { speed?: number };
  weather?: { main?: string; description?: string }[];
}

interface OWMForecastEntry {
  dt: number;
  main: { temp: number; temp_min: number; temp_max: number; humidity: number };
  pop?: number;
  wind?: { speed?: number };
  weather?: { main?: string; description?: string }[];
}

function mapWeatherIcon(mainCondition: string): WeatherForecastDay["icon"] {
  const m = mainCondition.toLowerCase();
  if (m.includes("thunder")) return "storm";
  if (m.includes("rain") || m.includes("drizzle")) return "rain";
  if (m.includes("cloud")) return "partly-cloudy";
  return "sun";
}

function computeSuitability(
  rainProb: number,
  windKmh: number,
  humidity: number
): { spray: SpraySuitability; irrigation: SpraySuitability } {
  let spray: SpraySuitability = "Good";
  if (rainProb >= 55 || windKmh >= 18) {
    spray = "Avoid";
  } else if (rainProb >= 30 || windKmh >= 12 || humidity >= 85) {
    spray = "Caution";
  }

  let irrigation: SpraySuitability = "Good";
  if (rainProb >= 60) {
    irrigation = "Avoid";
  } else if (rainProb >= 35) {
    irrigation = "Caution";
  }

  return { spray, irrigation };
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "OPENWEATHER_API_KEY is missing. Add it to .env.local to load live OpenWeatherMap data.",
      },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const lat = searchParams.get("lat")?.trim();
  const lon = searchParams.get("lon")?.trim();
  const langParam = searchParams.get("lang") || "en";
  const language: Language =
    langParam === "hi" || langParam === "bn" ? langParam : "en";

  let queryParams = "";
  if (lat && lon) {
    queryParams = `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
  } else {
    const cityQuery = q || "Karnal,IN";
    queryParams = `q=${encodeURIComponent(cityQuery)}`;
  }

  try {
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?${queryParams}&units=metric&appid=${encodeURIComponent(apiKey)}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?${queryParams}&units=metric&appid=${encodeURIComponent(apiKey)}`;

    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentUrl, { cache: "no-store" }),
      fetch(forecastUrl, { cache: "no-store" }),
    ]);

    if (!currentRes.ok) {
      const errBody = (await currentRes.json().catch(() => ({}))) as {
        message?: string;
      };
      return NextResponse.json(
        {
          error:
            errBody.message ||
            `OpenWeatherMap current weather failed (${currentRes.status}).`,
        },
        { status: currentRes.status }
      );
    }

    if (!forecastRes.ok) {
      const errBody = (await forecastRes.json().catch(() => ({}))) as {
        message?: string;
      };
      return NextResponse.json(
        {
          error:
            errBody.message ||
            `OpenWeatherMap forecast failed (${forecastRes.status}).`,
        },
        { status: forecastRes.status }
      );
    }

    const currentData = (await currentRes.json()) as OWMCurrentResponse;
    const forecastData = (await forecastRes.json()) as {
      list?: OWMForecastEntry[];
    };

    const list = forecastData.list ?? [];
    if (list.length === 0) {
      return NextResponse.json(
        { error: "OpenWeatherMap returned an empty 5-day forecast." },
        { status: 502 }
      );
    }

    const byDate = new Map<string, OWMForecastEntry[]>();
    for (const entry of list) {
      const dateStr = new Date(entry.dt * 1000).toISOString().split("T")[0];
      const existing = byDate.get(dateStr) ?? [];
      existing.push(entry);
      byDate.set(dateStr, existing);
    }

    const dailyEntries = Array.from(byDate.entries()).slice(0, 5);
    const forecast: WeatherForecastDay[] = dailyEntries.map(
      ([dateStr, items], idx) => {
        const tempMin = Math.round(
          Math.min(...items.map((i) => i.main.temp_min))
        );
        const tempMax = Math.round(
          Math.max(...items.map((i) => i.main.temp_max))
        );
        const tempAvg = Math.round(
          items.reduce((acc, i) => acc + i.main.temp, 0) / items.length
        );
        const humidity = Math.round(
          items.reduce((acc, i) => acc + i.main.humidity, 0) / items.length
        );
        const rainProb = Math.round(
          Math.max(...items.map((i) => (i.pop ?? 0) * 100))
        );
        const windKmh = Math.round(
          (items.reduce((acc, i) => acc + (i.wind?.speed ?? 0), 0) /
            items.length) *
            3.6
        );
        const midItem = items[Math.floor(items.length / 2)] ?? items[0];
        const condRaw =
          midItem.weather?.[0]?.description ||
          midItem.weather?.[0]?.main ||
          "Clear";
        const condition = condRaw.charAt(0).toUpperCase() + condRaw.slice(1);
        const { spray, irrigation } = computeSuitability(
          rainProb,
          windKmh,
          humidity
        );

        const d = new Date(dateStr);
        const dayLabel =
          idx === 0
            ? "Today"
            : idx === 1
              ? "Tomorrow"
              : d.toLocaleDateString("en-IN", { weekday: "short" });

        return {
          date: dateStr,
          dayLabel,
          tempMin,
          tempMax,
          tempAvg,
          humidity,
          rainProb,
          windKmh,
          condition,
          icon: mapWeatherIcon(midItem.weather?.[0]?.main ?? condition),
          spraySuitability: spray,
          irrigationSuitability: irrigation,
        };
      }
    );

    const currentTemp = Math.round(currentData.main.temp);
    const feelsLike = Math.round(currentData.main.feels_like);
    const currentHumidity = Math.round(currentData.main.humidity);
    const currentWindKmh = Math.round((currentData.wind?.speed ?? 0) * 3.6);
    const currentCondRaw =
      currentData.weather?.[0]?.description ||
      currentData.weather?.[0]?.main ||
      "Clear";
    const currentCondition =
      currentCondRaw.charAt(0).toUpperCase() + currentCondRaw.slice(1);
    const rainRisk24h = Math.max(
      forecast[0]?.rainProb ?? 0,
      forecast[1]?.rainProb ?? 0
    );

    const locDisplay = currentData.sys?.country
      ? `${currentData.name}, ${currentData.sys.country}`
      : currentData.name;

    let alertTitle = "Field Operations Advisory";
    let alertMsg =
      language === "hi"
        ? `${locDisplay} में छिड़काव और सिंचाई के लिए अनुकूल मौसम (${currentTemp}°C, हवा ${currentWindKmh} किमी/घंटा)।`
        : language === "bn"
          ? `${locDisplay}-এ স্প্রে ও সেচের জন্য অনুকূল আবহাওয়া (${currentTemp}°C, বাতাস ${currentWindKmh} কিমি/ঘণ্টা)।`
          : `Favorable spraying & irrigation conditions in ${locDisplay} (${currentTemp}°C, ${currentWindKmh} km/h wind).`;
    let severity: "info" | "warning" | "danger" = "info";

    if (rainRisk24h >= 55) {
      severity = "warning";
      alertMsg =
        language === "hi"
          ? `${locDisplay} में 24 घंटों में वर्षा की संभावना (${rainRisk24h}%) — सिंचाई रोकें और कीटनाशक छिड़काव टालें।`
          : language === "bn"
            ? `${locDisplay}-এ আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা (${rainRisk24h}%) — সেচ বন্ধ রাখুন এবং স্প্রে পিছিয়ে দিন।`
            : `Rain expected within 24 hours (${rainRisk24h}% probability in ${locDisplay}) — pause irrigation and delay pesticide spraying.`;
    } else if (currentWindKmh >= 18) {
      severity = "warning";
      alertMsg =
        language === "hi"
          ? `${locDisplay} में तेज़ हवा (${currentWindKmh} किमी/घंटा) — दवा बहने से बचाने के लिए छिड़काव टालें।`
          : language === "bn"
            ? `${locDisplay}-এ তীব্র বাতাস (${currentWindKmh} কিমি/ঘণ্টা) — স্প্রে এড়িয়ে চলুন।`
            : `High wind speed (${currentWindKmh} km/h) in ${locDisplay} — avoid foliar spraying to prevent spray drift.`;
    }

    if (language === "hi") alertTitle = "खेत कार्य चेतावनी";
    if (language === "bn") alertTitle = "মাঠের কাজের সতর্কতা";

    const payload: WeatherResponse = {
      locationName: locDisplay,
      country: currentData.sys?.country || "",
      currentTemp,
      feelsLike,
      humidity: currentHumidity,
      windKmh: currentWindKmh,
      rainRiskPercent: rainRisk24h,
      condition: currentCondition,
      smartAlert: {
        severity,
        title: alertTitle,
        message: alertMsg,
      },
      forecast,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to contact OpenWeatherMap: ${err.message}`
            : "Failed to fetch live weather data.",
      },
      { status: 502 }
    );
  }
}

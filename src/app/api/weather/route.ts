import { NextRequest, NextResponse } from "next/server";
import { sanitizeSearchQuery } from "@/lib/apiSecurity";
import type {
  Language,
  SpraySuitability,
  WeatherForecastDay,
  WeatherHourlySlot,
  WeatherResponse,
} from "@/lib/types";

interface OWMCurrentResponse {
  name: string;
  coord?: { lat?: number; lon?: number };
  sys?: { country?: string };
  main: { temp: number; feels_like: number; humidity: number };
  wind?: { speed?: number; gust?: number };
  weather?: { main?: string; description?: string }[];
}

interface OWMForecastEntry {
  dt: number;
  main: { temp: number; temp_min: number; temp_max: number; humidity: number };
  pop?: number;
  wind?: { speed?: number };
  weather?: { main?: string; description?: string }[];
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    dew_point_2m?: number;
    wind_speed_10m?: number;
    wind_gusts_10m?: number;
    weather_code?: number;
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    relative_humidity_2m_mean?: number[];
    precipitation_probability_max?: number[];
    precipitation_sum?: number[];
    wind_speed_10m_max?: number[];
    uv_index_max?: number[];
    et0_fao_evapotranspiration?: number[];
    weather_code?: number[];
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    relative_humidity_2m?: number[];
    dew_point_2m?: number[];
    precipitation_probability?: number[];
    wind_speed_10m?: number[];
    wind_gusts_10m?: number[];
  };
}

function mapWeatherIcon(mainCondition: string): WeatherForecastDay["icon"] {
  const m = mainCondition.toLowerCase();
  if (m.includes("thunder")) return "storm";
  if (m.includes("rain") || m.includes("drizzle")) return "rain";
  if (m.includes("cloud")) return "partly-cloudy";
  return "sun";
}

function mapWmoCode(code: number): {
  condition: string;
  icon: WeatherForecastDay["icon"];
} {
  if (code >= 95) return { condition: "Thunderstorm", icon: "storm" };
  if (code >= 61 && code <= 82) return { condition: "Rain", icon: "rain" };
  if (code >= 51 && code <= 57) return { condition: "Drizzle", icon: "rain" };
  if (code >= 1 && code <= 3) return { condition: "Partly Cloudy", icon: "partly-cloudy" };
  if (code === 45 || code === 48) return { condition: "Mist / Fog", icon: "cloud" };
  return { condition: "Clear Sky", icon: "sun" };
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

function computeDewPoint(tempC: number, rh: number): number {
  const safeRh = Math.max(5, Math.min(100, rh));
  return Math.round(tempC - (100 - safeRh) / 5);
}

async function resolveCoordsFromCity(
  cityQuery: string
): Promise<{ lat: number; lon: number; label: string; country: string } | null> {
  const safeCity = sanitizeSearchQuery(cityQuery, 80);
  if (!safeCity) return null;
  const params = new URLSearchParams({
    q: safeCity,
    format: "json",
    addressdetails: "1",
    limit: "1",
  });
  const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "AgriSmartAI/1.0 (smartagri-weather)",
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  if (!res || !res.ok) return null;
  const arr = (await res.json().catch(() => [])) as Array<{
    lat?: string;
    lon?: string;
    display_name?: string;
    address?: { city?: string; town?: string; state?: string; country_code?: string };
  }>;
  const top = arr[0];
  if (!top) return null;
  const lat = Number(top.lat);
  const lon = Number(top.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const name =
    top.address?.city ||
    top.address?.town ||
    top.display_name?.split(",")[0] ||
    cityQuery;
  const country = (top.address?.country_code || "IN").toUpperCase();
  return { lat, lon, label: `${name}, ${country}`, country };
}

async function fetchOpenMeteo(lat: number, lon: number): Promise<OpenMeteoResponse | null> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    String(lat)
  )}&longitude=${encodeURIComponent(
    String(lon)
  )}&daily=temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max,et0_fao_evapotranspiration,weather_code&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,wind_speed_10m,wind_gusts_10m,weather_code&current=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,wind_speed_10m,wind_gusts_10m,weather_code&timezone=auto&forecast_days=7&forecast_hours=48`;

  const res = await fetch(url, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  if (!res || !res.ok) return null;
  return (await res.json().catch(() => null)) as OpenMeteoResponse | null;
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const latParam = searchParams.get("lat")?.trim();
  const lonParam = searchParams.get("lon")?.trim();
  const langParam = searchParams.get("lang") || "en";
  const language: Language =
    langParam === "hi" || langParam === "bn" ? langParam : "en";

  let resolvedLat = latParam ? Number(latParam) : Number.NaN;
  let resolvedLon = lonParam ? Number(lonParam) : Number.NaN;
  const hasCoords = Number.isFinite(resolvedLat) && Number.isFinite(resolvedLon);

  const queryParams = hasCoords
    ? `lat=${encodeURIComponent(String(resolvedLat))}&lon=${encodeURIComponent(String(resolvedLon))}`
    : `q=${encodeURIComponent(q || "Siliguri,IN")}`;

  try {
    let currentOwm: OWMCurrentResponse | null = null;
    if (apiKey) {
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?${queryParams}&units=metric&appid=${encodeURIComponent(apiKey)}`,
        { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) }
      ).catch(() => null);
      if (currentRes?.ok) {
        currentOwm = (await currentRes.json().catch(() => null)) as OWMCurrentResponse | null;
        if (!hasCoords && currentOwm?.coord?.lat && currentOwm?.coord?.lon) {
          resolvedLat = currentOwm.coord.lat;
          resolvedLon = currentOwm.coord.lon;
        }
      }
    }

    let fallbackCityLabel = q || "Siliguri, IN";
    let fallbackCountry = "IN";
    if (!Number.isFinite(resolvedLat) || !Number.isFinite(resolvedLon)) {
      const geo = await resolveCoordsFromCity(q || "Siliguri,IN");
      if (geo) {
        resolvedLat = geo.lat;
        resolvedLon = geo.lon;
        fallbackCityLabel = geo.label;
        fallbackCountry = geo.country;
      } else {
        resolvedLat = 26.7271;
        resolvedLon = 88.3953;
      }
    }

    const meteo = await fetchOpenMeteo(resolvedLat, resolvedLon);
    let forecast: WeatherForecastDay[] = [];
    const hourly48h: WeatherHourlySlot[] = [];

    const dailyTimes = meteo?.daily?.time;
    if (meteo?.daily && dailyTimes && dailyTimes.length > 0) {
      const d = meteo.daily;
      forecast = dailyTimes.slice(0, 7).map((dateStr, idx) => {
        const tempMax = Math.round(d.temperature_2m_max?.[idx] ?? 28);
        const tempMin = Math.round(d.temperature_2m_min?.[idx] ?? 18);
        const tempAvg = Math.round((tempMax + tempMin) / 2);
        const humidity = Math.round(d.relative_humidity_2m_mean?.[idx] ?? 65);
        const rainProb = Math.round(d.precipitation_probability_max?.[idx] ?? 0);
        const rainMm = Number((d.precipitation_sum?.[idx] ?? 0).toFixed(1));
        const windKmh = Math.round(d.wind_speed_10m_max?.[idx] ?? 8);
        const uvIndex = Number((d.uv_index_max?.[idx] ?? 5).toFixed(1));
        const et0Mm = Number((d.et0_fao_evapotranspiration?.[idx] ?? 3.5).toFixed(1));
        const wmo = mapWmoCode(d.weather_code?.[idx] ?? 0);
        const { spray, irrigation } = computeSuitability(
          rainProb,
          windKmh,
          humidity
        );

        const parsedDate = new Date(dateStr);
        const dayLabel =
          idx === 0
            ? "Today"
            : idx === 1
              ? "Tomorrow"
              : parsedDate.toLocaleDateString("en-IN", { weekday: "short" });

        return {
          date: dateStr,
          dayLabel,
          tempMin,
          tempMax,
          tempAvg,
          humidity,
          rainProb,
          rainMm,
          windKmh,
          uvIndex,
          et0Mm,
          condition: wmo.condition,
          icon: wmo.icon,
          spraySuitability: spray,
          irrigationSuitability: irrigation,
        };
      });
    }

    const hourlyTimes = meteo?.hourly?.time;
    if (meteo?.hourly && hourlyTimes && hourlyTimes.length > 0) {
      const h = meteo.hourly;
      const nowMs = Date.now();
      let startIdx = hourlyTimes.findIndex((tIso) => Date.parse(tIso) >= nowMs - 45 * 60 * 1000);
      if (startIdx < 0) startIdx = 0;

      for (let offset = 0; offset < 48; offset += 3) {
        const idx = startIdx + offset;
        if (idx >= hourlyTimes.length) break;
        const temp = Math.round(h.temperature_2m?.[idx] ?? 24);
        const humidity = Math.round(h.relative_humidity_2m?.[idx] ?? 65);
        const dewPoint = Math.round(
          h.dew_point_2m?.[idx] ?? computeDewPoint(temp, humidity)
        );
        const rainProb = Math.round(h.precipitation_probability?.[idx] ?? 0);
        const windKmh = Math.round(h.wind_speed_10m?.[idx] ?? 8);
        const windGustKmh = Math.round(
          h.wind_gusts_10m?.[idx] ?? Math.round(windKmh * 1.35)
        );
        const { spray } = computeSuitability(rainProb, windKmh, humidity);

        hourly48h.push({
          timeIso: hourlyTimes[idx],
          hourOffset: offset,
          temp,
          humidity,
          dewPoint,
          rainProb,
          windKmh,
          windGustKmh,
          spraySuitability: spray,
        });
      }
    }

    // Fallback to OpenWeatherMap 5-day if Open-Meteo failed
    if (forecast.length === 0 && apiKey) {
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?${queryParams}&units=metric&appid=${encodeURIComponent(apiKey)}`,
        { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) }
      ).catch(() => null);

      if (forecastRes?.ok) {
        const forecastData = (await forecastRes.json()) as {
          list?: OWMForecastEntry[];
        };
        const byDate = new Map<string, OWMForecastEntry[]>();
        for (const entry of forecastData.list ?? []) {
          const dateStr = new Date(entry.dt * 1000).toISOString().split("T")[0];
          const existing = byDate.get(dateStr) ?? [];
          existing.push(entry);
          byDate.set(dateStr, existing);
        }

        forecast = Array.from(byDate.entries())
          .slice(0, 7)
          .map(([dateStr, items], idx) => {
            const tempMin = Math.round(Math.min(...items.map((i) => i.main.temp_min)));
            const tempMax = Math.round(Math.max(...items.map((i) => i.main.temp_max)));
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
              (items.reduce((acc, i) => acc + (i.wind?.speed ?? 0), 0) / items.length) *
                3.6
            );
            const midItem = items[Math.floor(items.length / 2)] ?? items[0];
            const condRaw =
              midItem.weather?.[0]?.description || midItem.weather?.[0]?.main || "Clear";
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
          });
      }
    }

    if (forecast.length === 0) {
      return NextResponse.json(
        { error: "Unable to load 7-day weather forecast right now." },
        { status: 502 }
      );
    }

    const currentTemp = currentOwm
      ? Math.round(currentOwm.main.temp)
      : Math.round(meteo?.current?.temperature_2m ?? forecast[0]?.tempAvg ?? 26);
    const feelsLike = currentOwm
      ? Math.round(currentOwm.main.feels_like)
      : Math.round(meteo?.current?.apparent_temperature ?? currentTemp);
    const currentHumidity = currentOwm
      ? Math.round(currentOwm.main.humidity)
      : Math.round(meteo?.current?.relative_humidity_2m ?? forecast[0]?.humidity ?? 65);
    const currentWindKmh = currentOwm
      ? Math.round((currentOwm.wind?.speed ?? 0) * 3.6)
      : Math.round(meteo?.current?.wind_speed_10m ?? forecast[0]?.windKmh ?? 8);
    const windGustKmh = currentOwm?.wind?.gust
      ? Math.round(currentOwm.wind.gust * 3.6)
      : Math.round(
          meteo?.current?.wind_gusts_10m ??
            hourly48h[0]?.windGustKmh ??
            Math.round(currentWindKmh * 1.35)
        );
    const dewPoint = Math.round(
      meteo?.current?.dew_point_2m ??
        hourly48h[0]?.dewPoint ??
        computeDewPoint(currentTemp, currentHumidity)
    );
    const currentCondRaw =
      currentOwm?.weather?.[0]?.description ||
      currentOwm?.weather?.[0]?.main ||
      mapWmoCode(meteo?.current?.weather_code ?? 0).condition;
    const currentCondition =
      currentCondRaw.charAt(0).toUpperCase() + currentCondRaw.slice(1);
    const rainRisk24h = Math.max(
      forecast[0]?.rainProb ?? 0,
      forecast[1]?.rainProb ?? 0
    );

    const locDisplay = currentOwm
      ? currentOwm.sys?.country
        ? `${currentOwm.name}, ${currentOwm.sys.country}`
        : currentOwm.name
      : fallbackCityLabel;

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
      country: currentOwm?.sys?.country || fallbackCountry,
      currentTemp,
      feelsLike,
      humidity: currentHumidity,
      dewPoint,
      windKmh: currentWindKmh,
      windGustKmh,
      uvIndex: forecast[0]?.uvIndex,
      et0Mm: forecast[0]?.et0Mm,
      rainRiskPercent: rainRisk24h,
      condition: currentCondition,
      smartAlert: {
        severity,
        title: alertTitle,
        message: alertMsg,
      },
      forecast,
      hourly48h,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to load weather data: ${err.message}`
            : "Failed to fetch live weather data.",
      },
      { status: 502 }
    );
  }
}

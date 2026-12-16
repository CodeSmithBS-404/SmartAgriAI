import { geocodeLruCache } from "@/lib/dsa/lruCache";
import type { GeoLocationOption } from "@/lib/types";

export async function cachedGeocodeSearch(
  query: string,
  signal?: AbortSignal
): Promise<GeoLocationOption[]> {
  const clean = query.trim();
  if (!clean) return [];

  const cacheKey = `q:${clean.toLowerCase()}`;
  const cached = geocodeLruCache.get(cacheKey) as
    | GeoLocationOption[]
    | undefined;
  if (cached) {
    return cached;
  }

  const res = await fetch(
    `/api/geocode?q=${encodeURIComponent(clean)}`,
    { cache: "no-store", signal }
  );
  const data = (await res.json().catch(() => ({}))) as {
    results?: GeoLocationOption[];
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || "Failed to search locations.");
  }

  const results = Array.isArray(data.results) ? data.results : [];
  if (results.length > 0) {
    geocodeLruCache.set(cacheKey, results);
  }
  return results;
}

export async function cachedReverseGeocode(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<GeoLocationOption | null> {
  const key = `rev:${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = geocodeLruCache.get(key) as
    | GeoLocationOption[]
    | undefined;
  if (cached && cached.length > 0) {
    return cached[0];
  }

  const res = await fetch(
    `/api/geocode?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}`,
    { cache: "no-store", signal }
  );
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as {
    results?: GeoLocationOption[];
  };
  const results = Array.isArray(data.results) ? data.results : [];
  if (results.length > 0) {
    geocodeLruCache.set(key, results);
    return results[0];
  }
  return null;
}

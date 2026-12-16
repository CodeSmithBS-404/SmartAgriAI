"use client";

import React, { useEffect, useRef, useState } from "react";
import { Crosshair, Loader2, MapPin, Search } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { rankFuzzyItems } from "@/lib/dsa/fuzzySearch";
import {
  cachedGeocodeSearch,
  cachedReverseGeocode,
} from "@/lib/geocodeClient";
import { INDIA_FARM_LOCATIONS } from "@/lib/searchCatalog";
import type { GeoLocationOption } from "@/lib/types";

function getLocalGeoMatches(query: string): GeoLocationOption[] {
  const q = query.trim();
  const pool = !q
    ? INDIA_FARM_LOCATIONS.slice(0, 6)
    : rankFuzzyItems(
        INDIA_FARM_LOCATIONS,
        q,
        (loc) => [
          loc.name,
          ...(loc.aliases ?? []),
          loc.district ?? "",
          loc.state,
        ],
        6
      ).map((r) => r.item);

  return pool.map((loc) => ({
    name: loc.name,
    state: loc.state,
    district: loc.district,
    country: "IN",
    lat: 0,
    lon: 0,
    label: [loc.name, loc.district && loc.district !== loc.name ? loc.district : "", loc.state]
      .filter(Boolean)
      .join(", "),
  }));
}

interface LocationAutocompleteProps {
  valueLabel: string;
  onSelectLocation: (loc: GeoLocationOption) => void;
  onNotice?: (message: string) => void;
  placeholder?: string;
  gpsButtonTitle?: string;
  gpsButtonLabel?: string;
  showSearchButton?: boolean;
  inputId?: string;
  compact?: boolean;
}

export function LocationAutocomplete({
  valueLabel,
  onSelectLocation,
  onNotice,
  placeholder,
  gpsButtonTitle,
  gpsButtonLabel,
  showSearchButton = false,
  inputId,
  compact = false,
}: LocationAutocompleteProps) {
  const { t } = useApp();
  const resolvedPlaceholder = placeholder ?? t.location.searchPlaceholder;
  const resolvedGpsTitle = gpsButtonTitle ?? t.location.gpsButtonTitle;
  const [draft, setDraft] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<GeoLocationOption[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastFetchedQueryRef = useRef<string>("");

  const displayValue = draft ?? valueLabel;

  // Cleanup timers and in-flight requests on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const fetchSuggestions = async (
    query: string
  ): Promise<GeoLocationOption[]> => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return [];
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSearching(true);
    try {
      const list = await cachedGeocodeSearch(trimmed, controller.signal);
      if (controller.signal.aborted) return [];
      const localFallbacks = getLocalGeoMatches(trimmed);
      const merged: GeoLocationOption[] = [...list];
      for (const loc of localFallbacks) {
        const exists = merged.some(
          (m) =>
            m.name.toLowerCase() === loc.name.toLowerCase() &&
            m.state.toLowerCase() === loc.state.toLowerCase()
        );
        if (!exists && merged.length < 7) {
          merged.push(loc);
        }
      }
      lastFetchedQueryRef.current = trimmed.toLowerCase();
      setSuggestions(merged);
      setActiveIndex(0);
      setOpen(merged.length > 0);
      return merged;
    } catch (err) {
      if (
        (err instanceof DOMException && err.name === "AbortError") ||
        (err instanceof Error && err.name === "AbortError")
      ) {
        return [];
      }
      return [];
    } finally {
      if (!controller.signal.aborted) {
        setSearching(false);
      }
    }
  };

  const handleInputChange = (nextVal: string) => {
    setDraft(nextVal);
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    abortRef.current?.abort();

    if (nextVal.trim().length < 2) {
      const quick = nextVal.trim().length === 0 ? getLocalGeoMatches("") : getLocalGeoMatches(nextVal);
      setSuggestions(quick);
      setOpen(quick.length > 0);
      setSearching(false);
      return;
    }

    // Immediate local catalog matches while /api/geocode debounces
    const instantLocal = getLocalGeoMatches(nextVal);
    if (instantLocal.length > 0) {
      setSuggestions(instantLocal);
      setActiveIndex(0);
      setOpen(true);
    }

    // 300ms debounce prevents race conditions & API spam while typing quickly
    debounceRef.current = window.setTimeout(() => {
      void fetchSuggestions(nextVal);
    }, 300);
  };

  const selectOption = async (loc: GeoLocationOption) => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    abortRef.current?.abort();
    setDraft(null);
    setSuggestions([]);
    setOpen(false);

    // Local catalog matches carry placeholder lat/lon = 0; resolve live coords cleanly
    if (loc.lat === 0 && loc.lon === 0) {
      setSearching(true);
      try {
        const list = await cachedGeocodeSearch(
          [loc.name, loc.state].filter(Boolean).join(", ")
        );
        const resolved = list[0];
        if (resolved && (resolved.lat !== 0 || resolved.lon !== 0)) {
          setSearching(false);
          onSelectLocation(resolved);
          return;
        }
      } catch {
        // Fall through with loc metadata if offline
      } finally {
        setSearching(false);
      }
    }

    setSearching(false);
    onSelectLocation(loc);
  };

  const commitTopMatch = async () => {
    const trimmed = displayValue.trim();
    if (!trimmed) return;

    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    // If suggestions already match current typed text, select immediately
    if (
      suggestions.length > 0 &&
      lastFetchedQueryRef.current === trimmed.toLowerCase()
    ) {
      selectOption(suggestions[activeIndex] ?? suggestions[0]);
      return;
    }

    // Fast-Enter case: user pressed Enter before 300ms debounce finished
    const list = await fetchSuggestions(trimmed);
    if (list.length > 0) {
      selectOption(list[0]);
    } else {
      onNotice?.(t("location.noMatch", { query: trimmed }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      if (suggestions.length > 0) {
        e.preventDefault();
        setOpen(true);
        setActiveIndex((idx) => (idx + 1) % suggestions.length);
      }
    } else if (e.key === "ArrowUp") {
      if (suggestions.length > 0) {
        e.preventDefault();
        setActiveIndex(
          (idx) => (idx - 1 + suggestions.length) % suggestions.length
        );
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      void commitTopMatch();
    }
  };

  const handleDetectGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      onNotice?.(t.location.gpsUnavailable);
      return;
    }

    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const resolved = await cachedReverseGeocode(lat, lon);
          if (resolved) {
            selectOption(resolved);
          } else {
            selectOption({
              name: t.location.currentLocationLabel,
              state: "",
              country: "IN",
              lat,
              lon,
              label: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
            });
          }
        } catch {
          onNotice?.(t.location.gpsResolveFailed);
        } finally {
          setLocatingGps(false);
        }
      },
      () => {
        setLocatingGps(false);
        onNotice?.(t.location.gpsDenied);
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search
            className={`absolute left-3 top-1/2 -translate-y-1/2 text-[#10B981] ${
              compact ? "h-3.5 w-3.5" : "h-4 w-4"
            }`}
          />
          <input
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            value={displayValue}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length > 0) {
                setOpen(true);
              } else {
                const quick = getLocalGeoMatches(draft ?? "");
                if (quick.length > 0) {
                  setSuggestions(quick);
                  setOpen(true);
                }
              }
            }}
            placeholder={resolvedPlaceholder}
            aria-label={resolvedPlaceholder}
            aria-expanded={open}
            aria-controls="location-suggestions-listbox"
            aria-autocomplete="list"
            className={`w-full rounded-xl border border-emerald-900/15 bg-[var(--input-bg)] font-semibold text-[var(--input-text)] shadow-xs placeholder:text-slate-400 transition-colors focus:border-[#064E3B] focus:outline-none dark:border-emerald-400/15 dark:placeholder:text-slate-500 dark:focus:border-[#10B981] ${
              compact
                ? "py-1.5 pl-8 pr-8 text-base sm:text-sm"
                : "min-h-[44px] py-2.5 pl-10 pr-9 text-base sm:text-sm"
            }`}
          />
          {searching && (
            <Loader2 className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-[#10B981]" />
          )}
        </div>

        {showSearchButton && (
          <button
            type="button"
            onClick={() => void commitTopMatch()}
            disabled={searching}
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#064E3B] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {t.common.search}
          </button>
        )}

        <button
          type="button"
          onClick={handleDetectGps}
          disabled={locatingGps}
          title={resolvedGpsTitle}
          aria-label={resolvedGpsTitle}
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white font-bold text-[#064E3B] shadow-xs transition-[transform,opacity,background-color,border-color,color] duration-200 hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-400/15 dark:bg-[#131E1A] dark:text-emerald-300 dark:hover:bg-[#1B2A24] ${
            gpsButtonLabel
              ? "px-3 py-2.5 text-xs"
              : compact
                ? "h-8 w-8"
                : "h-10 w-10"
          }`}
        >
          {locatingGps ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#10B981]" />
          ) : (
            <Crosshair className="h-3.5 w-3.5 text-[#10B981]" />
          )}
          {gpsButtonLabel && <span>{gpsButtonLabel}</span>}
        </button>
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {open && suggestions.length > 0 && (
        <ul
          id="location-suggestions-listbox"
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-emerald-950/10 bg-white/95 p-1.5 shadow-xl backdrop-blur-2xl dark:border-white/[0.15] dark:bg-[#1A2430]/95"
        >
          {suggestions.map((loc, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <li key={`${loc.label}-${loc.lat}-${loc.lon}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(loc);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition sm:text-sm ${
                    isHighlighted
                      ? "bg-emerald-50 font-bold text-[#064E3B] dark:bg-emerald-950/70 dark:text-emerald-300"
                      : "font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span className="truncate">{loc.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

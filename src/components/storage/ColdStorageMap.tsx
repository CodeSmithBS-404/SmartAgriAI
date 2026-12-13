"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { ArrowUpRight, Crosshair, ExternalLink } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getFacilityStatusDisplay } from "@/lib/cold-storage-status";
import type { ColdStorageFacility } from "@/lib/types";

export type UserPinMode = "app" | "gps" | "manual" | "city";

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "smartagri-div-icon",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:grab;">
        <span style="position:absolute;width:30px;height:30px;border-radius:9999px;background:rgba(16,185,129,0.35);animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>
        <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#0284c7;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(2,132,199,0.55);"></span>
      </div>
    `,
  });
}

function createFacilityPinIcon(active: boolean): L.DivIcon {
  const fill = active ? "#D97706" : "#064E3B";
  const ring = active ? "#FEF3C7" : "#D1FAE5";
  const accent = active ? "#FDE68A" : "#10B981";
  const size = active ? 40 : 32;
  const height = active ? 48 : 40;

  return L.divIcon({
    className: "smartagri-div-icon",
    iconSize: [size, height],
    iconAnchor: [size / 2, height - 2],
    popupAnchor: [0, -(height - 4)],
    html: `
      <div style="position:relative;width:${size}px;height:${height}px;display:flex;align-items:center;justify-content:center;">
        ${
          active
            ? `<span style="position:absolute;bottom:2px;width:24px;height:24px;border-radius:9999px;background:rgba(217,119,6,0.38);animation:marker-ping-ring 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>`
            : ""
        }
        <svg width="${size}" height="${height}" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:relative;filter:drop-shadow(0 4px 8px rgba(6,78,59,0.36));transform:${active ? "scale(1.08)" : "scale(1)"};transition:transform 180ms ease;">
          <path d="M18 2C9.71573 2 3 8.71573 3 17C3 28.25 18 42 18 42C18 42 33 28.25 33 17C33 8.71573 26.2843 2 18 2Z" fill="${fill}" stroke="${ring}" stroke-width="2.5"/>
          <circle cx="18" cy="17" r="6" fill="${accent}"/>
        </svg>
      </div>
    `,
  });
}

function MapClickHandler({
  onMoveUserLocation,
}: {
  onMoveUserLocation: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click(e) {
      onMoveUserLocation(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapController({
  userLat,
  userLon,
  pinMode,
  facilities,
  selectedFacilityId,
  recenterTrigger,
  markerRefs,
}: {
  userLat: number;
  userLon: number;
  pinMode: UserPinMode;
  facilities: ColdStorageFacility[];
  selectedFacilityId: string | null;
  recenterTrigger: number;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
}) {
  const map = useMap();
  const prevCoordsRef = useRef<{
    lat: number;
    lon: number;
    mode: UserPinMode;
  } | null>(null);

  // Sync view and invalidate size when user coordinates change or map becomes visible
  useEffect(() => {
    const prev = prevCoordsRef.current;
    const coordsChanged =
      !prev ||
      prev.lat !== userLat ||
      prev.lon !== userLon ||
      prev.mode !== pinMode;

    if (!prev) {
      map.setView([userLat, userLon], 10);
    } else if (coordsChanged) {
      if (pinMode === "manual") {
        map.panTo([userLat, userLon], { animate: true });
      } else {
        map.flyTo([userLat, userLon], 11, { duration: 0.7 });
      }
    }
    prevCoordsRef.current = { lat: userLat, lon: userLon, mode: pinMode };

    map.invalidateSize();
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    const container = map.getContainer();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(container);
    }

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [map, userLat, userLon, pinMode]);

  // Auto-fit bounds when facilities load (except while user is fine-tuning manual pin)
  useEffect(() => {
    if (selectedFacilityId || facilities.length === 0 || pinMode === "manual") {
      return;
    }
    const points: [number, number][] = [
      [userLat, userLon],
      ...facilities.map((f): [number, number] => [f.lat, f.lon]),
    ];
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
  }, [facilities, map, pinMode, selectedFacilityId, userLat, userLon]);

  // Recenter smoothly when user clicks "Recenter on My Location"
  useEffect(() => {
    if (recenterTrigger === 0) return;
    map.flyTo([userLat, userLon], 12, { duration: 0.65 });
  }, [map, recenterTrigger, userLat, userLon]);

  // Fly to selected facility and open its popup
  useEffect(() => {
    if (!selectedFacilityId) return;
    const fac = facilities.find((f) => f.id === selectedFacilityId);
    if (!fac) return;

    map.flyTo([fac.lat, fac.lon], 14, { duration: 0.65 });
    const marker = markerRefs.current[fac.id];
    if (marker) {
      const timer = window.setTimeout(() => {
        marker.openPopup();
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [facilities, map, markerRefs, selectedFacilityId]);

  return null;
}

export default function ColdStorageMap({
  userLat,
  userLon,
  pinMode,
  locationLabel,
  facilities,
  selectedFacilityId,
  onSelectFacility,
  onMoveUserLocation,
}: {
  userLat: number;
  userLon: number;
  pinMode: UserPinMode;
  locationLabel: string;
  facilities: ColdStorageFacility[];
  selectedFacilityId: string | null;
  onSelectFacility: (facilityId: string | null) => void;
  onMoveUserLocation: (lat: number, lon: number) => void;
}) {
  const { t } = useApp();
  const [recenterTrigger, setRecenterTrigger] = useState(0);
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  const userIcon = useMemo(() => createUserLocationIcon(), []);
  const defaultFacilityIcon = useMemo(() => createFacilityPinIcon(false), []);
  const activeFacilityIcon = useMemo(() => createFacilityPinIcon(true), []);

  const badgeLabel =
    pinMode === "gps"
      ? t.storage.liveLocationLabel
      : pinMode === "city"
        ? t("storage.showingCityBadge", { city: locationLabel })
        : pinMode === "manual"
          ? t.storage.customPinBadge
          : t.storage.approxLocationBadge;

  return (
    <div className="relative isolate z-0 h-[380px] w-full overflow-hidden rounded-2xl border border-emerald-900/15 bg-slate-100 shadow-xs dark:border-emerald-400/20 dark:bg-[#0D1512] md:h-[460px]">
      <MapContainer
        center={[userLat, userLon]}
        zoom={10}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onMoveUserLocation={onMoveUserLocation} />

        <MapController
          userLat={userLat}
          userLon={userLon}
          pinMode={pinMode}
          facilities={facilities}
          selectedFacilityId={selectedFacilityId}
          recenterTrigger={recenterTrigger}
          markerRefs={markerRefs}
        />

        {/* Draggable User Farm Location Pin */}
        <Marker
          position={[userLat, userLon]}
          icon={userIcon}
          draggable={true}
          eventHandlers={{
            dragend: (e) => {
              const pos = (e.target as L.Marker).getLatLng();
              onMoveUserLocation(pos.lat, pos.lng);
            },
          }}
        >
          <Popup>
            <div className="min-w-[190px] space-y-1 text-xs">
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    pinMode === "gps"
                      ? "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800"
                      : pinMode === "manual"
                        ? "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800"
                        : "bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800"
                  }`}
                >
                  {badgeLabel}
                </span>
              </div>
              <p className="font-extrabold text-[#064E3B] dark:text-emerald-300">
                {t.storage.yourFarmLocation}
              </p>
              {locationLabel && (
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {locationLabel}
                </p>
              )}
              <p className="pt-0.5 text-[10px] italic text-slate-500 dark:text-slate-400">
                {t.storage.dragOrTapHint}
              </p>
            </div>
          </Popup>
        </Marker>

        {/* Cold Storage & Warehouse Facility Pins */}
        {facilities.map((fac) => {
          const isSelected = selectedFacilityId === fac.id;
          const categoryLabel =
            fac.category === "Cold Storage"
              ? t.storage.catColdStorage
              : fac.category === "Warehouse"
                ? t.storage.catWarehouse
                : t.storage.catAgroHub;
          const statusInfo = getFacilityStatusDisplay(fac, t);

          return (
            <Marker
              key={fac.id}
              position={[fac.lat, fac.lon]}
              icon={isSelected ? activeFacilityIcon : defaultFacilityIcon}
              ref={(ref) => {
                markerRefs.current[fac.id] = ref;
              }}
              eventHandlers={{
                click: () => onSelectFacility(fac.id),
              }}
            >
              <Popup>
                <div className="min-w-[220px] space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                      {categoryLabel}
                    </span>
                    <span className="font-bold text-[#D97706] dark:text-amber-300">
                      {t("storage.kmAway", { km: fac.distanceKm })}
                    </span>
                  </div>

                  <div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${statusInfo.badgeClassName}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  <p className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                    {fac.name}
                  </p>
                  {fac.address && (
                    <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      {fac.address}
                    </p>
                  )}

                  {statusInfo.showCheckHoursLink && (
                    <a
                      href={fac.googleMapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 underline dark:text-sky-300"
                    >
                      {t.storage.checkOnGoogleMaps}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <a
                    href={fac.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#ffffff" }}
                    className="mt-1 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#064E3B] px-2.5 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-[#043b2d]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {t.storage.getDirections}
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating Recenter Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectFacility(null);
          setRecenterTrigger((n) => n + 1);
        }}
        className="absolute bottom-3 right-3 z-[450] inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white/95 px-3 py-2 text-xs font-bold text-[#064E3B] shadow-md backdrop-blur-xs transition hover:bg-emerald-50 dark:border-emerald-400/25 dark:bg-[#131E1A]/95 dark:text-emerald-300 dark:hover:bg-[#1B2A24]"
      >
        <Crosshair className="h-3.5 w-3.5 text-[#10B981]" />
        <span>{t.storage.recenterLocation}</span>
      </button>
    </div>
  );
}

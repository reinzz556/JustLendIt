"use client";

import { Map, Navigation } from "lucide-react";

export function googleMapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function googleMapsDirectionsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

function openGoogleMaps(lat: number, lng: number) {
  const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function navigateTo(lat: number, lng: number) {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export default function MapLinks({
  latitude,
  longitude,
  label,
}: {
  latitude: number;
  longitude: number;
  label?: string;
}) {
  return (
    <div
      className="map-actions"
      role="group"
      aria-label={label ? `Peta lokasi ${label}` : "Peta lokasi"}
    >
      <button
        type="button"
        className="btn secondary map-btn"
        onClick={() => openGoogleMaps(latitude, longitude)}
      >
        <Map size={15} aria-hidden="true" />
        Buka Maps
      </button>
      <button
        type="button"
        className="btn secondary map-btn"
        onClick={() => navigateTo(latitude, longitude)}
      >
        <Navigation size={15} aria-hidden="true" />
        Buka navigasi
      </button>
    </div>
  );
}

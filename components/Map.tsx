"use client";

import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import type { Listing } from "@/lib/types";

// Default leaflet icons break with webpack → provide a custom pin.
const pinIcon = L.divIcon({
  className: "",
  html: `<div style="
    width:38px;height:38px;border-radius:50% 50% 50% 0;
    background:#FF6A3D;transform:rotate(-45deg);
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 6px 14px rgba(255,106,61,0.45);border:2px solid white;">
    <span style="transform:rotate(45deg);font-size:18px">📍</span>
  </div>`,
  iconSize: [38, 38],
  iconAnchor: [19, 38],
});

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom() || 12, { animate: true });
  }, [lat, lng, map]);
  return null;
}

export default function MapView({
  center,
  listings,
  onSelect,
}: {
  center: { lat: number; lng: number };
  listings: Listing[];
  onSelect: (l: Listing) => void;
}) {
  const markers = useMemo(() => listings, [listings]);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={12}
      zoomControl={false}
      className="h-dvh w-dvw"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Recenter lat={center.lat} lng={center.lng} />
      {markers.map((l) => (
        <Marker
          key={l.id}
          position={[l.lat, l.lng]}
          icon={pinIcon}
          eventHandlers={{ click: () => onSelect(l) }}
        />
      ))}
    </MapContainer>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import BannerAd from "@/components/BannerAd";
import BottomSheet from "@/components/BottomSheet";
import ShareNeighbors from "@/components/ShareNeighbors";
import type { Listing } from "@/lib/types";
import { supabaseBrowser } from "@/lib/supabase/client";

// Leaflet must not SSR.
const MapView = dynamic(() => import("@/components/Map"), { ssr: false });

export default function MapPage() {
  const sb = supabaseBrowser();
  const [center, setCenter] = useState({ lat: 39.8283, lng: -98.5795 }); // US center fallback
  const [listings, setListings] = useState<Listing[]>([]);
  const [selected, setSelected] = useState<Listing | null>(null);

  // Ask for precise location; fall back to profile.
  useEffect(() => {
    (async () => {
      const { data: { user } } = await sb.auth.getUser();
      if (user) {
        const { data } = await sb
          .from("profiles")
          .select("lat,lng")
          .eq("id", user.id)
          .maybeSingle();
        if (data?.lat && data?.lng) setCenter({ lat: data.lat, lng: data.lng });
      }
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (p) => setCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
          () => {}
        );
      }
    })();
  }, []);

  // Fetch listings within ~50 miles whenever center changes.
  useEffect(() => {
    (async () => {
      const { data } = await sb.rpc("listings_nearby", {
        in_lat: center.lat,
        in_lng: center.lng,
        radius_miles: 50,
      });
      setListings((data as Listing[]) || []);
    })();
  }, [center.lat, center.lng]);

  return (
    <main className="relative">
      <ShareNeighbors />
      <MapView center={center} listings={listings} onSelect={setSelected} />

      {/* Fixed 320x50 ad — free browsers only (future gating: check !isSubscriber) */}
      <BannerAd />

      {selected && <BottomSheet listing={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}

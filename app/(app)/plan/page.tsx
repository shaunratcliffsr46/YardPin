"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { planRoute, gmapsUrl, type Stop } from "@/lib/route";
import type { Listing } from "@/lib/types";
import BannerAd from "@/components/BannerAd";
import { Navigation } from "lucide-react";

const SUGGESTED = ["tools", "kids", "furniture", "clothes", "books", "vintage", "food truck", "festival"];

export default function PlanPage() {
  const sb = supabaseBrowser();
  const [origin, setOrigin] = useState({ lat: 0, lng: 0 });
  const [listings, setListings] = useState<Listing[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [result, setResult] = useState<ReturnType<typeof planRoute> | null>(null);

  useEffect(() => {
    (async () => {
      navigator.geolocation?.getCurrentPosition((p) =>
        setOrigin({ lat: p.coords.latitude, lng: p.coords.longitude })
      );
      const { data } = await sb.rpc("listings_nearby", {
        in_lat: origin.lat || 39.8,
        in_lng: origin.lng || -98.5,
        radius_miles: 50,
      });
      setListings((data as Listing[]) || []);
    })();
  }, [origin.lat, origin.lng]);

  function toggle(tag: string) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function generate() {
    const stops: Stop[] = listings.map((l) => ({
      id: l.id,
      title: l.title,
      lat: l.lat,
      lng: l.lng,
      tags: l.tags,
      address: l.address,
    }));
    setResult(planRoute(origin, stops, interests));
  }

  const nav = result ? gmapsUrl(origin, result.ordered) : "";

  return (
    <main className="px-5 py-6 max-w-md mx-auto pb-24">
      <h1 className="text-3xl font-black">Plan my route</h1>
      <p className="text-sub mt-1">Pick what you're hunting. We'll route the best stops.</p>

      <div className="mt-5">
        <p className="label">Your interests</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED.map((t) => (
            <button
              key={t}
              onClick={() => toggle(t)}
              className={`pill ${interests.includes(t) ? "!bg-brand !text-white !border-brand" : ""}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <input
          className="input"
          placeholder="Add your own..."
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <button
          className="btn-ghost"
          onClick={() => {
            if (custom.trim()) {
              setInterests((p) => [...p, custom.trim()]);
              setCustom("");
            }
          }}
        >
          Add
        </button>
      </div>

      <button onClick={generate} className="btn-primary w-full mt-6">Build my route</button>

      {result && (
        <div className="mt-6 space-y-3 animate-fade-in">
          <div className="card p-4 flex gap-4">
            <div>
              <p className="text-xs text-sub">Stops</p>
              <p className="text-2xl font-black">{result.ordered.length}</p>
            </div>
            <div>
              <p className="text-xs text-sub">Miles</p>
              <p className="text-2xl font-black">{result.totalMiles.toFixed(1)}</p>
            </div>
            <div>
              <p className="text-xs text-sub">~Drive</p>
              <p className="text-2xl font-black">{result.estMinutes}m</p>
            </div>
          </div>

          <ol className="space-y-2">
            {result.ordered.map((s, i) => (
              <li key={s.id} className="card p-3 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-brand text-white font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">{s.title}</p>
                  <p className="text-xs text-sub truncate">{s.address}</p>
                </div>
              </li>
            ))}
          </ol>

          <a href={nav} target="_blank" rel="noreferrer" className="btn-primary w-full">
            <Navigation className="h-4 w-4" /> Start Navigation
          </a>
        </div>
      )}

      <BannerAd />
    </main>
  );
}

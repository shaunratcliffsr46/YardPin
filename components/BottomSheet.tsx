"use client";

import { X, MapPin, Users, Share2, Navigation } from "lucide-react";
import type { Listing } from "@/lib/types";
import { prettyDate } from "@/lib/utils";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function BottomSheet({
  listing,
  onClose,
}: {
  listing: Listing;
  onClose: () => void;
}) {
  const sb = supabaseBrowser();
  const [going, setGoing] = useState(listing.going_count);
  const [amGoing, setAmGoing] = useState(false);
  const [items, setItems] = useState<string[]>(listing.ai_items || []);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    // Ask Gemini if we don't have cached items yet
    if (items.length === 0 && listing.description) {
      setLoadingItems(true);
      fetch("/api/ai/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: listing.id, title: listing.title, description: listing.description }),
      })
        .then((r) => r.json())
        .then((d) => setItems(d.items || []))
        .finally(() => setLoadingItems(false));
    }
  }, [listing.id]);

  async function toggleGoing() {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    if (amGoing) {
      await sb.from("attendances").delete().match({ listing_id: listing.id, user_id: user.id });
      setAmGoing(false);
      setGoing((g) => Math.max(0, g - 1));
    } else {
      await sb.from("attendances").insert({ listing_id: listing.id, user_id: user.id });
      setAmGoing(true);
      setGoing((g) => g + 1);
    }
  }

  async function share() {
    const url = `${window.location.origin}/sale/${listing.slug}`;
    const text = `Check out "${listing.title}" on YardPin 🗺️`;
    if (navigator.share) {
      try {
        await navigator.share({ title: listing.title, text, url });
      } catch {}
    } else {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      alert("Link copied!");
    }
  }

  const directions = `https://www.google.com/maps/dir/?api=1&destination=${listing.lat},${listing.lng}`;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 animate-slide-up pb-[72px]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mx-auto max-w-md rounded-t-3xl border border-line border-b-0 bg-surface shadow-2xl max-h-[75vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-surface/95 backdrop-blur p-4 flex items-start gap-3 border-b border-line">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-brand font-bold">
              {listing.category}
            </p>
            <h2 className="text-xl font-black leading-tight">{listing.title}</h2>
            <p className="text-sm text-sub flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" /> {listing.address}
            </p>
            <p className="text-xs text-sub mt-0.5">{prettyDate(listing.event_start)}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-line" aria-label="close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {listing.photos?.length > 0 && (
            <div className="flex gap-2 overflow-x-auto -mx-4 px-4 snap-x">
              {listing.photos.map((p, i) => (
                <img
                  key={i}
                  src={p}
                  alt=""
                  className="h-40 w-56 rounded-xl object-cover snap-start shrink-0"
                />
              ))}
            </div>
          )}

          {listing.description && (
            <p className="text-sm text-ink/90 leading-relaxed">{listing.description}</p>
          )}

          <div>
            <p className="text-xs font-bold text-sub uppercase tracking-wide mb-2">
              ✨ Likely items {loadingItems && "— generating…"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {items.length > 0
                ? items.map((it, i) => (
                    <span key={i} className="pill">{it}</span>
                  ))
                : !loadingItems && <span className="text-sm text-sub">—</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a href={directions} target="_blank" rel="noreferrer" className="btn-ghost">
              <Navigation className="h-4 w-4" /> Directions
            </a>
            <button onClick={toggleGoing} className={amGoing ? "btn-primary" : "btn-ghost"}>
              <Users className="h-4 w-4" /> I'm Going · {going}
            </button>
          </div>

          <button onClick={share} className="btn-primary w-full">
            <Share2 className="h-4 w-4" /> Share this sale
          </button>
        </div>
      </div>
    </div>
  );
}

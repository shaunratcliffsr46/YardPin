"use client";
import { Megaphone, X } from "lucide-react";
import { useState } from "react";

export default function ShareNeighbors() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  async function share() {
    const url = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
    const text = "Finding yard sales on YardPin — check it out 🗺️";
    if (navigator.share) {
      try {
        await navigator.share({ title: "YardPin", text, url });
      } catch {}
    } else {
      navigator.clipboard.writeText(`${text} ${url}`);
      alert("Link copied!");
    }
  }

  return (
    <div className="fixed top-[env(safe-area-inset-top)] inset-x-3 z-30 mt-3 animate-fade-in">
      <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface/95 backdrop-blur px-4 py-2.5 flex items-center gap-3 shadow-xl shadow-black/40">
        <Megaphone className="h-5 w-5 text-brand" />
        <p className="text-sm flex-1">
          Tell your neighbors — share YardPin!
        </p>
        <button onClick={share} className="text-xs font-bold text-brand">Share</button>
        <button onClick={() => setOpen(false)} aria-label="dismiss">
          <X className="h-4 w-4 text-sub" />
        </button>
      </div>
    </div>
  );
}

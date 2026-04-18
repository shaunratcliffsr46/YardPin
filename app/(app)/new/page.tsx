"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PLAN_LABEL } from "@/lib/stripe";

const PLANS = [
  { id: "yard_onetime", category: "yard" },
  { id: "yard_monthly", category: "yard" },
  { id: "festival_onetime", category: "festival" },
  { id: "foodtruck_monthly", category: "foodtruck" },
];

export default function NewListingPage() {
  const sb = supabaseBrowser();
  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    event_start: "",
    tags: "",
    plan: "yard_onetime",
    lat: 0,
    lng: 0,
  });
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function geocode() {
    if (!form.address) return;
    // Free Nominatim geocoder. Good enough for MVP.
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        form.address
      )}`
    );
    const d = await res.json();
    if (d?.[0]) setForm((f) => ({ ...f, lat: +d[0].lat, lng: +d[0].lon }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr("");

    const { data: { user } } = await sb.auth.getUser();
    if (!user) return setErr("Please log in");

    if (!form.lat || !form.lng) await geocode();

    // Upload photos (up to 5).
    const photos: string[] = [];
    for (const f of files.slice(0, 5)) {
      const path = `${user.id}/${crypto.randomUUID()}-${f.name}`;
      const { error } = await sb.storage.from("listing-photos").upload(path, f);
      if (!error) {
        const { data } = sb.storage.from("listing-photos").getPublicUrl(path);
        photos.push(data.publicUrl);
      }
    }

    const category = PLANS.find((p) => p.id === form.plan)?.category || "yard";
    const { data: listing, error } = await sb
      .from("listings")
      .insert({
        user_id: user.id,
        title: form.title,
        description: form.description,
        address: form.address,
        lat: form.lat,
        lng: form.lng,
        event_start: form.event_start,
        category,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        photos,
        plan: form.plan,
        paid: false,
      })
      .select()
      .single();

    if (error || !listing) {
      setErr(error?.message || "Failed");
      setLoading(false);
      return;
    }

    // Kick off Stripe checkout.
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listing_id: listing.id, plan: form.plan }),
    });
    const d = await res.json();
    if (d.url) window.location.href = d.url;
    else setErr(d.error || "Checkout error");
    setLoading(false);
  }

  return (
    <main className="px-5 py-6 max-w-md mx-auto">
      <h1 className="text-3xl font-black">List a sale</h1>
      <p className="text-sub mt-1">Pin it on the map in 60 seconds.</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label">Title</label>
          <input className="input" required value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Huge multi-family garage sale" />
        </div>
        <div>
          <label className="label">Short description</label>
          <textarea className="input" rows={3} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Kids clothes, tools, furniture..." />
        </div>
        <div>
          <label className="label">Address</label>
          <input className="input" required value={form.address} onBlur={geocode}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="123 Main St, Springfield" />
          {form.lat !== 0 && (
            <p className="text-xs text-sub mt-1">📍 {form.lat.toFixed(4)}, {form.lng.toFixed(4)}</p>
          )}
        </div>
        <div>
          <label className="label">Event date & time</label>
          <input className="input" required type="datetime-local" value={form.event_start}
            onChange={(e) => setForm({ ...form, event_start: e.target.value })} />
        </div>
        <div>
          <label className="label">Tags (comma-separated)</label>
          <input className="input" value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="tools, clothes, furniture" />
        </div>
        <div>
          <label className="label">Photos (up to 5)</label>
          <input className="input" type="file" accept="image/*" multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))} />
        </div>
        <div>
          <label className="label">Plan</label>
          <div className="space-y-2">
            {PLANS.map((p) => (
              <label key={p.id} className={`card p-3 flex items-center gap-3 cursor-pointer ${form.plan === p.id ? "border-brand" : ""}`}>
                <input type="radio" name="plan" checked={form.plan === p.id}
                  onChange={() => setForm({ ...form, plan: p.id })} />
                <span className="text-sm">{PLAN_LABEL[p.id]}</span>
              </label>
            ))}
          </div>
        </div>
        <p className="text-xs text-sub">
          After payment, your listing auto-expires 7 days after the event date.
        </p>
        {err && <p className="text-red-400 text-sm">{err}</p>}
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Working…" : "Continue to payment"}
        </button>
      </form>
    </main>
  );
}

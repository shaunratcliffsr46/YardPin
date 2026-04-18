"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const sb = supabaseBrowser();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    lat: 0,
    lng: 0,
    referral: params.get("ref") || "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (p) =>
        setForm((f) => ({
          ...f,
          lat: p.coords.latitude,
          lng: p.coords.longitude,
        })),
      () => {}
    );
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErr("");

    const { data, error } = await sb.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { name: form.name },
        emailRedirectTo: `${window.location.origin}/map`,
      },
    });
    if (error || !data.user) {
      setStatus("error");
      setErr(error?.message || "Could not sign up");
      return;
    }

    const { error: pErr } = await sb.from("profiles").insert({
      id: data.user.id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      lat: form.lat || null,
      lng: form.lng || null,
      referred_by: form.referral || null,
    });
    if (pErr) {
      setStatus("error");
      setErr(pErr.message);
      return;
    }

    if (form.referral) {
      const { data: ref } = await sb
        .from("profiles")
        .select("id")
        .eq("referral_code", form.referral)
        .maybeSingle();
      if (ref?.id) {
        await sb.from("referrals").insert({
          referrer_id: ref.id,
          referred_id: data.user.id,
          code: form.referral,
        });
      }
    }

    router.push("/map");
  }

  return (
    <main className="min-h-dvh px-6 py-10 flex flex-col">
      <h1 className="text-3xl font-black">Create your account</h1>
      <p className="mt-1 text-sub">One signup. Then map, plan & go.</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label">Full name</label>
          <input className="input" required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" required type="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" required type="tel" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div>
          <label className="label">Home address</label>
          <input className="input" required value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div>
          <label className="label">Password (8+ chars)</label>
          <input className="input" required minLength={8} type="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <div>
          <label className="label">Referral code (optional — save 25%)</label>
          <input className="input" value={form.referral}
            onChange={(e) => setForm({ ...form, referral: e.target.value })} />
        </div>

        <div className="rounded-xl border border-line bg-surface p-3 text-xs text-sub leading-relaxed">
          <strong className="text-ink">Privacy notice:</strong> We only store your data to show
          nearby sales. We do <strong className="text-ink">NOT</strong> track you across apps or
          networks. Data is <strong className="text-ink">never sold</strong>.{" "}
          {form.lat
            ? `✓ Location captured (${form.lat.toFixed(3)}, ${form.lng.toFixed(3)}).`
            : "Allow location to see sales near you."}
        </div>

        {err && <p className="text-red-400 text-sm">{err}</p>}

        <button disabled={status === "loading"} className="btn-primary w-full">
          {status === "loading" ? "Creating…" : "Create account"}
        </button>

        <p className="text-sm text-sub text-center">
          Already have one? <Link href="/login" className="text-brand underline">Log in</Link>
        </p>
      </form>
    </main>
  );
}

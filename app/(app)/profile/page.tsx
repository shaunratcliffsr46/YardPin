"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Copy, Bell, LogOut, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const sb = supabaseBrowser();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [pushOn, setPushOn] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const { data } = await sb.from("profiles").select("*").eq("id", user.id).single();
      setProfile(data);
      setPushOn(!!data?.push_sub);
    })();
  }, []);

  const refLink =
    profile?.referral_code &&
    `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/signup?ref=${profile.referral_code}`;

  async function copy() {
    if (!refLink) return;
    await navigator.clipboard.writeText(refLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function share() {
    if (!refLink) return;
    const text = `I'm using YardPin to find yard sales near me — use my code ${profile.referral_code} for 25% off your first month.`;
    if (navigator.share) {
      try { await navigator.share({ title: "YardPin", text, url: refLink }); } catch {}
    } else copy();
  }

  async function enablePush() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      alert("Push not supported on this device");
      return;
    }
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
    });
    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sub.toJSON()),
    });
    setPushOn(true);
  }

  async function logout() {
    await sb.auth.signOut();
    router.push("/");
  }

  if (!profile) return <main className="p-6 text-sub">Loading…</main>;

  return (
    <main className="px-5 py-6 max-w-md mx-auto pb-24">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-brand to-amber-400 flex items-center justify-center text-2xl font-black">
          {profile.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-black">{profile.name}</h1>
          <p className="text-sub text-sm">{profile.email}</p>
        </div>
      </div>

      <section className="mt-6 card p-4">
        <p className="text-xs uppercase tracking-wide text-brand font-bold">Referral program</p>
        <h2 className="text-lg font-black mt-1">Share your code & save 25%</h2>
        <p className="text-sm text-sub mt-1">
          They get 25% off their first month. You get 25% off your next cycle. Unlimited.
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2.5">
          <code className="flex-1 text-sm truncate">{refLink}</code>
          <button onClick={copy} className="btn-ghost !py-1.5 !px-2">
            <Copy className="h-4 w-4" /> {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <button onClick={share} className="btn-primary w-full mt-3">
          <Share2 className="h-4 w-4" /> Share my code
        </button>
      </section>

      <section className="mt-4 card p-4">
        <p className="text-xs uppercase tracking-wide text-brand font-bold">Notifications</p>
        <button onClick={enablePush} disabled={pushOn} className="btn-ghost w-full mt-2">
          <Bell className="h-4 w-4" />
          {pushOn ? "Push notifications enabled" : "Enable push for new sales near you"}
        </button>
      </section>

      <section className="mt-4 card p-4 text-xs text-sub leading-relaxed">
        <strong className="text-ink">Privacy:</strong> We only store your data to show nearby sales.
        We do NOT track you across apps or networks. Data is never sold.
      </section>

      <button onClick={logout} className="btn-ghost w-full mt-6 !text-red-400">
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </main>
  );
}

function urlBase64ToUint8Array(b64: string) {
  const padding = "=".repeat((4 - (b64.length % 4)) % 4);
  const base64 = (b64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) out[i] = raw.charCodeAt(i);
  return out;
}

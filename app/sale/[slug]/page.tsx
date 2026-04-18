import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { prettyDate } from "@/lib/utils";
import { MapPin, Calendar, Users } from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

async function loadListing(slug: string) {
  const sb = supabaseAdmin();
  const { data } = await sb
    .from("listings")
    .select("*")
    .eq("slug", slug)
    .eq("paid", true)
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const l = await loadListing(slug);
  if (!l) return { title: "Sale not found" };

  const title = `${l.title} · ${prettyDate(l.event_start)}`;
  const description =
    (l.description || "").slice(0, 160) || "Yard sale listed on YardPin";
  const image = l.photos?.[0] || "/icons/og.png";
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/sale/${l.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, images: [image],
      type: "article", siteName: "YardPin",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SalePage({ params }: Props) {
  const { slug } = await params;
  const l = await loadListing(slug);
  if (!l) notFound();

  const directions = `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;

  return (
    <main className="min-h-dvh">
      {l.photos?.[0] && (
        <img src={l.photos[0]} alt="" className="h-72 w-full object-cover" />
      )}
      <div className="px-5 py-6 max-w-md mx-auto">
        <p className="text-xs uppercase tracking-wide text-brand font-bold">{l.category}</p>
        <h1 className="text-3xl font-black mt-1">{l.title}</h1>

        <div className="mt-4 space-y-2 text-sm">
          <p className="flex gap-2 items-center"><Calendar className="h-4 w-4 text-sub" /> {prettyDate(l.event_start)}</p>
          <p className="flex gap-2 items-center"><MapPin className="h-4 w-4 text-sub" /> {l.address}</p>
          <p className="flex gap-2 items-center"><Users className="h-4 w-4 text-sub" /> {l.going_count} people going</p>
        </div>

        {l.description && (
          <p className="mt-4 text-ink/90 leading-relaxed">{l.description}</p>
        )}

        {l.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {l.tags.map((t: string) => <span key={t} className="pill">{t}</span>)}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2">
          <a href={directions} className="btn-ghost" target="_blank" rel="noreferrer">Directions</a>
          <Link href="/map" className="btn-primary">Open in app</Link>
        </div>

        <div className="mt-8 card p-4 text-center">
          <p className="text-sm text-sub">See all yard sales near you</p>
          <Link href="/signup" className="btn-primary mt-2 w-full">Get YardPin free</Link>
        </div>
      </div>
    </main>
  );
}

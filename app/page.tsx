import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();

  // If logged in, go straight to the map.
  if (user) redirect("/map");

  return (
    <main className="min-h-dvh flex flex-col">
      <section className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-sub">
          <span className="h-2 w-2 rounded-full bg-brand animate-pulse" />
          Live in your neighborhood
        </div>
        <h1 className="text-5xl sm:text-6xl font-black tracking-tight">
          Find yard sales
          <br />
          <span className="text-brand">near you</span>.
        </h1>
        <p className="mt-5 max-w-md text-sub text-lg">
          Open the map. Plan your route. Score the deals.
          Yard sales, garage sales, flea markets, festivals & food trucks — all in one tap.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full max-w-sm">
          <Link href="/signup" className="btn-primary flex-1">Get started</Link>
          <Link href="/login" className="btn-ghost flex-1">Log in</Link>
        </div>
        <p className="mt-8 text-xs text-sub max-w-sm leading-relaxed">
          <strong className="text-ink">Privacy first.</strong> We only store your data to show
          sales near you. We do <strong className="text-ink">NOT</strong> track you across apps
          or networks. Data is <strong className="text-ink">never sold</strong>.
        </p>
      </section>

      <footer className="p-6 text-center text-sub text-xs">
        © {new Date().getFullYear()} YardPin · Made for your neighborhood
      </footer>
    </main>
  );
}

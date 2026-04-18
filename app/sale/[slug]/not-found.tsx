import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-8 text-center">
      <p className="text-6xl">🪧</p>
      <h1 className="text-2xl font-black mt-4">Sale not found</h1>
      <p className="text-sub mt-2">
        It may have ended or been taken down.
      </p>
      <Link href="/map" className="btn-primary mt-6">See sales near you</Link>
    </main>
  );
}

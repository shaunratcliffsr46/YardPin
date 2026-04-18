import { milesBetween } from "./utils";

export type Stop = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  tags?: string[];
  address: string;
};

// Score listings by tag overlap, then run nearest-neighbor from user origin.
export function planRoute(
  origin: { lat: number; lng: number },
  listings: Stop[],
  interests: string[],
  max = 8
) {
  const scored = listings
    .map((l) => {
      const hits = (l.tags || []).filter((t) =>
        interests.some((i) => t.toLowerCase().includes(i.toLowerCase()))
      ).length;
      const dist = milesBetween(origin, l);
      // Higher = better
      const score = hits * 5 - dist * 0.2;
      return { l, score, dist };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(5, max))
    .map((x) => x.l);

  // Nearest-neighbor route from origin
  const remaining = [...scored];
  const ordered: Stop[] = [];
  let cursor = origin;
  let totalMiles = 0;
  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    remaining.forEach((s, i) => {
      const d = milesBetween(cursor, s);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });
    totalMiles += bestDist;
    cursor = remaining[bestIdx];
    ordered.push(cursor);
    remaining.splice(bestIdx, 1);
  }

  const estMinutes = Math.round(totalMiles * 2.2); // rough 27 mph avg city
  return { ordered: ordered.slice(0, max), totalMiles, estMinutes };
}

// Build a Google Maps "dir" URL with waypoints for Start Navigation
export function gmapsUrl(origin: { lat: number; lng: number }, stops: Stop[]) {
  if (!stops.length) return "https://maps.google.com";
  const dest = stops[stops.length - 1];
  const waypoints = stops
    .slice(0, -1)
    .map((s) => `${s.lat},${s.lng}`)
    .join("|");
  const base = "https://www.google.com/maps/dir/?api=1";
  const params = new URLSearchParams({
    origin: `${origin.lat},${origin.lng}`,
    destination: `${dest.lat},${dest.lng}`,
    travelmode: "driving",
  });
  if (waypoints) params.set("waypoints", waypoints);
  return `${base}&${params.toString()}`;
}

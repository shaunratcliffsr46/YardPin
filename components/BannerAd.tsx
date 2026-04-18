"use client";

/**
 * ───────────────────────────────────────────────────────────────────────────
 *  BannerAd — 320x50 fixed banner slot (free tier users only).
 *
 *  🔁  HOW TO REPLACE THIS PLACEHOLDER WITH GOOGLE ADSENSE LATER
 *  ───────────────────────────────────────────────────────────────────────────
 *  1. Apply + get approved at https://adsense.google.com
 *  2. In app/layout.tsx add the AdSense script <head> tag:
 *
 *     <Script
 *       async
 *       strategy="afterInteractive"
 *       src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXX"
 *       crossOrigin="anonymous"
 *     />
 *
 *  3. In Google AdSense create an AD UNIT sized 320x50 → copy the data-ad-slot id.
 *  4. Replace the JSX inside <div data-ad-slot> below with:
 *
 *     <ins
 *       className="adsbygoogle"
 *       style={{ display: "inline-block", width: 320, height: 50 }}
 *       data-ad-client="ca-pub-XXXX"
 *       data-ad-slot="YOUR_AD_SLOT_ID"
 *     />
 *     <Script id="ad-init" strategy="afterInteractive">
 *       {`(adsbygoogle = window.adsbygoogle || []).push({});`}
 *     </Script>
 *
 *  5. Swap `showPlaceholder` to `false` and you're live.
 *
 *  Swapping to another network (Ezoic, Mediavine, Carbon Ads, direct-sold):
 *  — just replace the inner JSX — the 320x50 slot + bottom-fixed container stays.
 * ───────────────────────────────────────────────────────────────────────────
 */

export default function BannerAd({
  showPlaceholder = true,
}: {
  showPlaceholder?: boolean;
}) {
  return (
    <div
      className="pointer-events-auto fixed bottom-[72px] inset-x-0 z-30 flex justify-center"
      aria-label="advertisement"
    >
      <div
        data-ad-slot="yardpin-320x50"
        className="w-[320px] h-[50px] rounded-xl overflow-hidden border border-line bg-surface shadow-xl shadow-black/40 flex items-center"
      >
        {showPlaceholder ? (
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex w-full h-full items-center gap-3 px-3"
          >
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-brand to-amber-400 flex items-center justify-center shrink-0">
              <span className="text-lg">🧰</span>
            </div>
            <div className="flex-1 leading-tight">
              <p className="text-[13px] font-semibold text-ink truncate">
                Shop tools, bins & supplies
              </p>
              <p className="text-[11px] text-sub truncate">
                For your next sale — free shipping $25+
              </p>
            </div>
            <span className="text-[10px] text-sub uppercase tracking-wide">Ad</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

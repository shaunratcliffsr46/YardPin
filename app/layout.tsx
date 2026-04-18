import type { Metadata, Viewport } from "next";
import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "YardPin — find yard sales near you",
    template: "%s · YardPin",
  },
  description:
    "YardPin is the fastest way to find yard sales, garage sales, flea markets, festivals, and food trucks nearby. Open the map, plan your route, go.",
  manifest: "/manifest.json",
  applicationName: "YardPin",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "YardPin" },
  openGraph: {
    title: "YardPin — find yard sales near you",
    description: "Tap the map. Plan your route. Score deals.",
    url: "/",
    siteName: "YardPin",
    images: ["/icons/og.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YardPin",
    description: "Find yard sales near you.",
    images: ["/icons/og.png"],
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B10",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh">
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(console.error);
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

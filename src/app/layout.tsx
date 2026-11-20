import type { Metadata, Viewport } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | SUGAM",
    default: "SUGAM — Busy, Well-Organised Department Store",
  },
  description: "Mobile-first department store powered by Nile. Discover fashion, electronics, lifestyle and more.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#401735",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-sugam-bg text-sugam-text font-sans antialiased selection:bg-sugam-orange/20 selection:text-sugam-plum pb-20 md:pb-0">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

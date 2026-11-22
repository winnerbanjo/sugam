import type { Metadata, Viewport } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | SUGAM",
    default: "SUGAM — Luxury Department Store & Curated Archive",
  },
  description: "Official SUGAM Department Store. High-fashion apparel, directional footwear, and curated statement essentials with nationwide express delivery.",
  icons: {
    icon: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-sugam-bg text-sugam-text font-sans antialiased selection:bg-black selection:text-white pb-20 md:pb-0">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

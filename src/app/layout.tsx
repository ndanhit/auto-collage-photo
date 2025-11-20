import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Auto Collage Photo - Free Automatic Photo Collage Maker",
  description: "Create stunning photo collages automatically and for free. Upload your photos, choose a layout, and let our smart tool arrange them instantly. No signup needed.",
  keywords: ["auto collage", "photo collage maker", "free collage tool", "automatic image layout", "online collage creator", "photo grid", "instagram layout"],
  authors: [{ name: "RotRiDaddyMommy" }],
  icons: {
    icon: [
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'icon', url: '/favicon.ico' },
    ],
  },
  openGraph: {
    title: "Auto Collage Photo - Free Automatic Photo Collage Maker",
    description: "Create stunning photo collages automatically and for free. Upload your photos, choose a layout, and let our smart tool arrange them instantly.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Auto Collage Photo",
    description: "Free automatic photo collage maker.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

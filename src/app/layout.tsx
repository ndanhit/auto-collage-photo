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
  metadataBase: new URL('https://acp.feedxiu.site'),
  title: "Auto Collage Photo - Free Automatic Photo Collage Maker",
  description: "Create stunning photo collages automatically and for free. Upload your photos, choose a layout, and let our smart tool arrange them instantly. No signup needed.",
  keywords: ["auto collage", "photo collage maker", "free collage tool", "automatic image layout", "online collage creator", "photo grid", "instagram layout"],
  authors: [{ name: "RotRiDaddyMommy" }],
  manifest: '/manifest.json',
  alternates: {
    canonical: 'https://acp.feedxiu.site',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon-57x57.png', sizes: '57x57', type: 'image/png' },
      { url: '/apple-icon-60x60.png', sizes: '60x60', type: 'image/png' },
      { url: '/apple-icon-72x72.png', sizes: '72x72', type: 'image/png' },
      { url: '/apple-icon-76x76.png', sizes: '76x76', type: 'image/png' },
      { url: '/apple-icon-114x114.png', sizes: '114x114', type: 'image/png' },
      { url: '/apple-icon-120x120.png', sizes: '120x120', type: 'image/png' },
      { url: '/apple-icon-144x144.png', sizes: '144x144', type: 'image/png' },
      { url: '/apple-icon-152x152.png', sizes: '152x152', type: 'image/png' },
      { url: '/apple-icon-180x180.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'apple-touch-icon-precomposed', url: '/apple-icon-precomposed.png' },
      { rel: 'mask-icon', url: '/apple-icon.png' },
    ],
  },
  other: {
    'msapplication-TileColor': '#ffffff',
    'msapplication-TileImage': '/ms-icon-144x144.png',
    'msapplication-config': '/browserconfig.xml',
  },
  openGraph: {
    title: "Auto Collage Photo - Free Automatic Photo Collage Maker",
    description: "Create stunning photo collages automatically and for free. Upload your photos, choose a layout, and let our smart tool arrange them instantly.",
    type: "website",
    locale: "en_US",
    url: "https://acp.feedxiu.site",
    siteName: "Auto Collage Photo",
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Auto Collage Photo - Free Automatic Photo Collage Maker',
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Auto Collage Photo - Free Automatic Photo Collage Maker",
    description: "Create stunning photo collages automatically and for free. Upload your photos, choose a layout, and let our smart tool arrange them instantly.",
    images: ['/og-image.png'],
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': 'https://acp.feedxiu.site/#webapp',
        name: 'Auto Collage Photo',
        url: 'https://acp.feedxiu.site',
        description: 'Create stunning photo collages automatically and for free. Upload your photos, choose a layout, and let our smart tool arrange them instantly. No signup needed.',
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web Browser',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          'Automatic photo collage creation',
          'Multiple layout options',
          'Free to use',
          'No signup required',
          'Instant results',
          'Photo grid maker',
        ],
        screenshot: 'https://acp.feedxiu.site/og-image.png',
        author: {
          '@type': 'Organization',
          name: 'RotRiDaddyMommy',
        },
      },
      {
        '@type': 'Organization',
        '@id': 'https://acp.feedxiu.site/#organization',
        name: 'Auto Collage Photo',
        url: 'https://acp.feedxiu.site',
        logo: {
          '@type': 'ImageObject',
          url: 'https://acp.feedxiu.site/apple-icon-180x180.png',
          width: 180,
          height: 180,
        },
        sameAs: [],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://acp.feedxiu.site/#website',
        url: 'https://acp.feedxiu.site',
        name: 'Auto Collage Photo',
        description: 'Free Automatic Photo Collage Maker',
        publisher: {
          '@id': 'https://acp.feedxiu.site/#organization',
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://acp.feedxiu.site/?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        {/* Google Analytics */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-RBB872GVF0"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-RBB872GVF0');
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}


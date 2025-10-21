import { WeatherProvider } from "@/application/context/WeatherContext";
import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Weather Companion - Seu Aplicativo de Clima Inteligente",
  description: "Um aplicativo de clima moderno e elegante com notificações inteligentes baseadas no clima. Acompanhe o tempo atual e a previsão dos próximos dias com interface intuitiva e acessível.",
  keywords: ["clima", "tempo", "previsão", "meteorologia", "notificações", "PWA"],
  authors: [{ name: "Weather Companion Team" }],
  creator: "Weather Companion",
  publisher: "Weather Companion",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://weather-companion.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://weather-companion.vercel.app",
    title: "Weather Companion - Seu Aplicativo de Clima Inteligente",
    description: "Um aplicativo de clima moderno e elegante com notificações inteligentes baseadas no clima.",
    siteName: "Weather Companion",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Weather Companion - Aplicativo de Clima",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Weather Companion - Seu Aplicativo de Clima Inteligente",
    description: "Um aplicativo de clima moderno e elegante com notificações inteligentes baseadas no clima.",
    images: ["/og-image.png"],
    creator: "@weathercompanion",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192x192.png",
    shortcut: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Weather Companion",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3B82F6" },
    { media: "(prefers-color-scheme: dark)", color: "#1E40AF" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-PT" className={`${inter.variable} ${manrope.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icons/icon-192x192.png" />
        <meta name="theme-color" content="#3B82F6" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Weather Companion" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="mask-icon" href="/icons/safari-pinned-tab.svg" color="#3B82F6" />
      </head>
      <body className="font-sans antialiased">
        <WeatherProvider>
          {children}
        </WeatherProvider>
      </body>
    </html>
  );
}

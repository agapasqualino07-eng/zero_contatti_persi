import type { Metadata, Viewport } from "next";
import { Calistoga, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { launchReady, offer, siteConfig, siteUrl } from "@/lib/site-config";

const calistoga = Calistoga({ weight: "400", variable: "--font-calistoga", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap" });

const title = `${siteConfig.name}: risposta in ${offer.responseMinutes} minuti per concessionarie a Catania`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "it_IT",
    url: siteUrl,
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
  },
  twitter: { card: "summary_large_image", title, description: siteConfig.description },
  // Finché il numero WhatsApp non è impostato il sito è un'anteprima: non va indicizzato.
  robots: { index: launchReady, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f1720",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${calistoga.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh pb-24 md:pb-0">
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Vai al contenuto
        </a>
        {children}
      </body>
    </html>
  );
}

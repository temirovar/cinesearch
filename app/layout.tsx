import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SITE_NAME } from "@/lib/constants";
import { getI18n } from "@/lib/i18n/server";
import { getSiteUrl } from "@/lib/seo";
import { getImageBaseUrl } from "@/lib/tmdb";
import { AppProviders } from "@/providers/AppProviders";

import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: dict.meta.siteTitle, template: `%s | ${SITE_NAME}` },
    description: dict.meta.siteDescription,
    applicationName: SITE_NAME,
    keywords: ["movies", "tv shows", "trailers", "watchlist", "TMDB", "movie discovery"],
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: dict.meta.siteTitle,
      description: dict.meta.siteDescription,
      url: "/",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.siteTitle,
      description: dict.meta.siteDescription,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#141414",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/** Analytics only report from Vercel deployments (the scripts don't exist elsewhere). */
const onVercel = process.env.VERCEL === "1";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ dict }, imageBaseUrl] = await Promise.all([getI18n(), getImageBaseUrl()]);

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh bg-background font-sans text-sm text-white antialiased">
        <AppProviders imageBaseUrl={imageBaseUrl}>
          <a
            href="#main-content"
            className="sr-only z-[200] rounded-md bg-white px-4 py-2 font-semibold text-black focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
          >
            {dict.nav.skipToContent}
          </a>
          <Navbar />
          {/* min-h-dvh keeps the footer below the first viewport while content streams in (no CLS). */}
          <main id="main-content" className="min-h-dvh">
            {children}
          </main>
          <Footer />
        </AppProviders>
        {onVercel && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}

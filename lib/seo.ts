import type { Metadata } from "next";

import { SITE_NAME } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import { truncate } from "@/lib/utils";

/** Absolute site origin for canonical URLs, Open Graph and the sitemap. */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit && /^https?:\/\//.test(explicit)) return explicit.replace(/\/+$/, "");
  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) return `https://${vercelProduction}`;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function languageAlternates(path: string): Record<string, string> {
  void path;
  return {};
}

interface PageMetadataInput {
  /** Page title without the "| CineSearch" suffix (added by the root template). */
  title: string;
  description: string;
  /** Path, e.g. `/movie/27205`. */
  path: string;
  locale?: Locale;
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "profile";
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
}: PageMetadataInput): Metadata {
  const text = truncate(description.trim(), 160);
  const images = image ? [{ url: image, alt: imageAlt ?? title }] : undefined;

  return {
    title,
    description: text,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description: text,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: `${title} | ${SITE_NAME}`,
      description: text,
      ...(image ? { images: [image] } : {}),
    },
  };
}

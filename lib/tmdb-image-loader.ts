"use client";

/**
 * Custom next/image loader for TMDB images.
 *
 * TMDB's CDN serves a fixed set of pre-resized JPEGs (w92 … w1280, original),
 * so instead of re-optimizing images through the host we map every width that
 * next/image asks for onto the closest TMDB bucket. The source URL carries the
 * largest allowed bucket in its hash fragment (see `getLoaderSource`).
 *
 * Non-TMDB sources (local placeholders, YouTube thumbnails) are rendered with
 * `unoptimized`, so they never reach this loader; they are returned unchanged
 * as a safety net.
 */

type LoaderParams = { src: string; width: number; quality?: number };

const SIZE_WIDTH: Record<string, number> = {
  w92: 92,
  w185: 185,
  w300: 300,
  w342: 342,
  w500: 500,
  w780: 780,
  w1280: 1280,
  h632: 421,
  original: Number.POSITIVE_INFINITY,
};

const WIDTH_BUCKETS = [
  "w92",
  "w185",
  "w300",
  "w342",
  "w500",
  "w780",
  "w1280",
  "original",
];

const TMDB_SOURCE = /^(https:\/\/[^#?]+\/)original\/([^#?]+)#(w\d+|h\d+|original)$/;

function pickSize(width: number, cap: string): string {
  const capWidth = SIZE_WIDTH[cap] ?? Number.POSITIVE_INFINITY;
  for (const size of WIDTH_BUCKETS) {
    const sizeWidth = SIZE_WIDTH[size];
    if (sizeWidth > capWidth) break;
    if (sizeWidth >= width) return size;
  }
  return cap;
}

export default function tmdbImageLoader({ src, width }: LoaderParams): string {
  const match = TMDB_SOURCE.exec(src);
  if (!match) return src;
  const [, base, file, cap] = match;
  return `${base}${pickSize(width, cap)}/${file}`;
}

/**
 * TMDB image URL helpers. Safe to import from both server and client code.
 *
 * URLs follow the TMDB configuration contract: `secure_base_url + size + file_path`.
 * The base URL comes from `/configuration` (see `getImageConfig` in lib/tmdb.ts and
 * the ImageConfigProvider); the constant below is only the documented fallback.
 */

export const DEFAULT_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

export const POSTER_SIZES = ["w342", "w500", "w780"] as const;
export const BACKDROP_SIZES = ["w780", "w1280", "original"] as const;
export const PROFILE_SIZES = ["w185", "h632"] as const;
export const STILL_SIZES = ["w300", "original"] as const;
export const LOGO_SIZES = ["w185", "w300"] as const;

export type PosterSize = (typeof POSTER_SIZES)[number];
export type BackdropSize = (typeof BACKDROP_SIZES)[number];
export type ProfileSize = (typeof PROFILE_SIZES)[number];
export type StillSize = (typeof STILL_SIZES)[number];
export type LogoSize = (typeof LOGO_SIZES)[number];
export type ImageSize = PosterSize | BackdropSize | ProfileSize | StillSize | LogoSize;

export type ImageKind = "poster" | "backdrop" | "profile" | "still" | "logo";

export const PLACEHOLDERS: Record<ImageKind, string> = {
  poster: "/placeholder-poster.svg",
  backdrop: "/placeholder-backdrop.svg",
  profile: "/placeholder-profile.svg",
  still: "/placeholder-backdrop.svg",
  logo: "/placeholder-backdrop.svg",
};

/** Largest size each kind of image is ever requested at. */
export const MAX_SIZE: Record<ImageKind, ImageSize> = {
  poster: "w780",
  backdrop: "original",
  profile: "h632",
  still: "original",
  logo: "w300",
};

export function normalizeBaseUrl(base: string | null | undefined): string {
  if (!base || !/^https:\/\//.test(base)) return DEFAULT_IMAGE_BASE_URL;
  return base.endsWith("/") ? base : `${base}/`;
}

/** `secure_base_url + size + file_path`, or null when TMDB has no image. */
export function buildImageUrl(
  path: string | null | undefined,
  size: ImageSize,
  baseUrl: string = DEFAULT_IMAGE_BASE_URL,
): string | null {
  if (!path) return null;
  const file = path.startsWith("/") ? path.slice(1) : path;
  return `${normalizeBaseUrl(baseUrl)}${size}/${file}`;
}

export function getPosterUrl(
  path: string | null | undefined,
  size: PosterSize = "w500",
  baseUrl?: string,
): string {
  return buildImageUrl(path, size, baseUrl) ?? PLACEHOLDERS.poster;
}

export function getBackdropUrl(
  path: string | null | undefined,
  size: BackdropSize = "w1280",
  baseUrl?: string,
): string {
  return buildImageUrl(path, size, baseUrl) ?? PLACEHOLDERS.backdrop;
}

export function getProfileUrl(
  path: string | null | undefined,
  size: ProfileSize = "w185",
  baseUrl?: string,
): string {
  return buildImageUrl(path, size, baseUrl) ?? PLACEHOLDERS.profile;
}

/**
 * Source URL handed to next/image. It points at the largest allowed size for the
 * image kind; the `#cap` fragment tells the custom loader (lib/tmdb-image-loader.ts)
 * the maximum size it may pick for that image.
 */
export function getLoaderSource(
  path: string,
  kind: ImageKind,
  maxSize: ImageSize = MAX_SIZE[kind],
  baseUrl?: string,
): string {
  return `${buildImageUrl(path, "original", baseUrl)}#${maxSize}`;
}

/** YouTube thumbnail for a video key. */
export function getYouTubeThumbnail(key: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(key)}/hqdefault.jpg`;
}

/**
 * Review author avatars are either TMDB paths or legacy absolute Gravatar URLs
 * stored with a leading slash ("/https://secure.gravatar.com/...").
 */
export function getAvatarUrl(
  path: string | null | undefined,
  baseUrl?: string,
): string | null {
  if (!path) return null;
  if (path.startsWith("/http")) return path.slice(1);
  return buildImageUrl(path, "w185", baseUrl);
}

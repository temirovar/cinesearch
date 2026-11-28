/**
 * Application locale configuration (English only).
 */

export const LOCALES = ["en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
};

/** BCP 47 tags for Intl formatting and `<html lang>`. */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
};

/** TMDB content language. */
export const TMDB_LANGUAGE: Record<
  Locale,
  { primary: string; fallbacks: readonly string[] }
> = {
  en: { primary: "en-US", fallbacks: [] },
};

/** ISO 639-1 codes understood. */
export const READABLE_LANGUAGES: Record<Locale, ReadonlySet<string>> = {
  en: new Set(["en"]),
};

/** Regions for watch providers and age ratings. */
export const CONTENT_REGIONS: Record<Locale, readonly string[]> = {
  en: ["US"],
};

export function isLocale(value: unknown): value is Locale {
  return value === "en";
}

/** Path is served directly without locale prefixes. */
export function localizePath(path: string, locale?: Locale): string {
  void locale;
  return path || "/";
}

/** Strips locale if any, returning standard path. */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  return { locale: "en", path: pathname || "/" };
}

export function negotiateLocale(header?: string | null): Locale {
  void header;
  return "en";
}

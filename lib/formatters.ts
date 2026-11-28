import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";

/**
 * Locale-aware formatting helpers. Formatter instances are memoized per locale.
 */

const cache = new Map<
  string,
  Intl.NumberFormat | Intl.DateTimeFormat | Intl.DisplayNames
>();

function memo<T extends Intl.NumberFormat | Intl.DateTimeFormat | Intl.DisplayNames>(
  key: string,
  create: () => T,
): T {
  let value = cache.get(key) as T | undefined;
  if (!value) {
    value = create();
    cache.set(key, value);
  }
  return value;
}

const RUNTIME_UNITS: Record<Locale, { h: string; m: string }> = {
  en: { h: "h", m: "m" },
};

/** "2h 28m" / "2 ч 28 мин" / "2 soat 28 daq" */
export function formatRuntime(
  minutes: number | null | undefined,
  locale: Locale = "en",
): string {
  if (!minutes || minutes <= 0) return "";
  const { h, m } = RUNTIME_UNITS[locale];
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}${m}`;
  return rest === 0 ? `${hours}${h}` : `${hours}${h} ${rest}${m}`;
}

/** "$160,000,000" — returns "" for unknown (0) values. TMDB amounts are in USD. */
export function formatCurrency(
  amount: number | null | undefined,
  locale: Locale = "en",
): string {
  if (!amount || amount <= 0) return "";
  return memo(
    `currency:${locale}`,
    () =>
      new Intl.NumberFormat(INTL_LOCALE[locale], {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }),
  ).format(amount);
}

/** "1.2K" */
export function formatCompactNumber(
  value: number | null | undefined,
  locale: Locale = "en",
): string {
  if (!value) return "0";
  return memo(
    `compact:${locale}`,
    () =>
      new Intl.NumberFormat(INTL_LOCALE[locale], {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
  ).format(value);
}

/** TMDB rating with one decimal ("8.4"); "—" when unrated. */
export function formatRating(rating: number | null | undefined): string {
  if (!rating || rating <= 0) return "—";
  return rating.toFixed(1);
}

function parseDate(date: string): Date | null {
  const parsed = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** "July 16, 2010" */
export function formatDate(
  date: string | null | undefined,
  locale: Locale = "en",
): string {
  if (!date) return "";
  const parsed = parseDate(date);
  if (!parsed) return "";
  return (
    memo(
      `date:${locale}`,
      () =>
        new Intl.DateTimeFormat(INTL_LOCALE[locale], {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        }),
    ) as Intl.DateTimeFormat
  ).format(parsed);
}

/** "Jul 16, 2010" */
export function formatShortDate(
  date: string | null | undefined,
  locale: Locale = "en",
): string {
  if (!date) return "";
  const parsed = parseDate(date);
  if (!parsed) return "";
  return (
    memo(
      `shortDate:${locale}`,
      () =>
        new Intl.DateTimeFormat(INTL_LOCALE[locale], {
          year: "numeric",
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }),
    ) as Intl.DateTimeFormat
  ).format(parsed);
}

function displayName(type: "language" | "region", code: string, locale: Locale): string {
  try {
    const names = memo(
      `${type}:${locale}`,
      () => new Intl.DisplayNames([INTL_LOCALE[locale]], { type }),
    ) as Intl.DisplayNames;
    const name = names.of(type === "region" ? code.toUpperCase() : code);
    return name
      ? name.charAt(0).toLocaleUpperCase(INTL_LOCALE[locale]) + name.slice(1)
      : code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/** ISO 639-1 → localized name ("ja" → "Japanese" / "японский"). */
export function formatLanguage(
  code: string | null | undefined,
  locale: Locale = "en",
): string {
  return code ? displayName("language", code, locale) : "";
}

/** ISO 3166-1 → localized name ("US" → "United States" / "Соединенные Штаты"). */
export function formatRegion(
  code: string | null | undefined,
  locale: Locale = "en",
): string {
  return code ? displayName("region", code, locale) : "";
}

/** Whole years between two ISO dates (used for a person's age). */
export function yearsBetween(from: string, to: string): number | null {
  const start = parseDate(from);
  const end = parseDate(to);
  if (!start || !end) return null;
  let years = end.getUTCFullYear() - start.getUTCFullYear();
  const beforeBirthday =
    end.getUTCMonth() < start.getUTCMonth() ||
    (end.getUTCMonth() === start.getUTCMonth() && end.getUTCDate() < start.getUTCDate());
  if (beforeBirthday) years -= 1;
  return years >= 0 ? years : null;
}

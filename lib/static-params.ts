import "server-only";

import { getI18n } from "@/lib/i18n/server";
import {
  dataOrNull,
  getMovieList,
  getPopularPeople,
  getTVList,
  isTmdbConfigured,
} from "@/lib/tmdb";

/** Popular titles/people prerendered per locale at build time; the rest use ISR on first visit. */
const PRERENDER_COUNT = 10;

/**
 * Cache Components needs at least one param per dynamic route. Without TMDB
 * credentials at build time these well-known ids are used (their data then
 * resolves at request time).
 */
const FALLBACK_IDS = { movie: "550", tv: "1399", person: "287" } as const;

type Kind = keyof typeof FALLBACK_IDS;

export async function popularIds(kind: Kind): Promise<{ id: string }[]> {
  if (!isTmdbConfigured()) return [{ id: FALLBACK_IDS[kind] }];
  const { locale } = await getI18n();
  const results: { id: number }[] =
    (kind === "movie"
      ? dataOrNull(await getMovieList("popular", locale))?.results
      : kind === "tv"
        ? dataOrNull(await getTVList("popular", locale))?.results
        : dataOrNull(await getPopularPeople(locale))?.results) ?? [];
  const ids = results.slice(0, PRERENDER_COUNT).map((item) => ({ id: String(item.id) }));
  return ids.length > 0 ? ids : [{ id: FALLBACK_IDS[kind] }];
}

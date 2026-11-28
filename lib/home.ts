import "server-only";

import { GENRE_IDS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { toHeroItem, toMediaItems } from "@/lib/normalize";
import { mapResult } from "@/lib/queries";
import {
  dataOrNull,
  discoverMovies,
  getGenres,
  getMovieList,
  getTrendingMovies,
  getTrendingTV,
  getTVList,
  type TmdbResult,
} from "@/lib/tmdb";
import { interleave, seededShuffle, uniqueBy } from "@/lib/utils";
import type { HeroItem, MediaItem } from "@/types/media";

export type HomeRowKey = keyof Dictionary["home"]["rows"];

export interface HomeRowConfig {
  key: HomeRowKey;
  href: string;
}

export const HOME_ROWS: readonly HomeRowConfig[] = [
  { key: "trendingDay", href: "/discover?type=movie&sort=popularity" },
  { key: "trendingWeek", href: "/discover?type=tv&sort=popularity" },
  { key: "popularMovies", href: "/discover?type=movie&sort=popularity" },
  { key: "topRatedMovies", href: "/discover?type=movie&sort=rating" },
  { key: "nowPlaying", href: "/discover?type=movie&sort=release_date&release=released" },
  { key: "upcoming", href: "/discover?type=movie&release=upcoming" },
  { key: "action", href: `/genre/movie/${GENRE_IDS.action}` },
  { key: "comedy", href: `/genre/movie/${GENRE_IDS.comedy}` },
  { key: "horror", href: `/genre/movie/${GENRE_IDS.horror}` },
  { key: "popularTv", href: "/discover?type=tv&sort=popularity" },
  { key: "topRatedTv", href: "/discover?type=tv&sort=rating" },
];

const ROW_SIZE = 20;

/** Merge a movie list and a TV list; fails only when both sources fail. */
function combineTrending(
  movies: TmdbResult<MediaItem[]>,
  shows: TmdbResult<MediaItem[]>,
): TmdbResult<MediaItem[]> {
  if (!movies.ok && !shows.ok) return movies;
  const movieItems = movies.ok ? movies.data : [];
  const showItems = shows.ok ? shows.data : [];
  return { ok: true, data: interleave(movieItems, showItems).slice(0, ROW_SIZE) };
}

function genreRow(genreId: number, locale: Locale) {
  return discoverMovies(
    {
      with_genres: genreId,
      sort_by: "popularity.desc",
      include_adult: false,
      include_video: false,
      "vote_count.gte": 100,
    },
    locale,
  );
}

async function trending(window: "day" | "week", locale: Locale) {
  const [movieResult, tvResult] = await Promise.all([
    getTrendingMovies(window, locale),
    getTrendingTV(window, locale),
  ]);
  return combineTrending(
    mapResult(movieResult, (data) => toMediaItems(data.results, "movie")),
    mapResult(tvResult, (data) => toMediaItems(data.results, "tv")),
  );
}

export async function loadHomeRow(
  key: HomeRowKey,
  locale: Locale,
): Promise<TmdbResult<MediaItem[]>> {
  const movies = (result: Awaited<ReturnType<typeof getMovieList>>) =>
    mapResult(result, (data) => toMediaItems(data.results, "movie"));

  switch (key) {
    case "trendingDay":
      return trending("day", locale);
    case "trendingWeek":
      return trending("week", locale);
    case "popularMovies":
      return movies(await getMovieList("popular", locale));
    case "topRatedMovies":
      return movies(await getMovieList("top_rated", locale));
    case "nowPlaying":
      return movies(await getMovieList("now_playing", locale));
    case "upcoming":
      return movies(await getMovieList("upcoming", locale));
    case "action":
    case "comedy":
    case "horror":
      return mapResult(await genreRow(GENRE_IDS[key], locale), (data) =>
        toMediaItems(data.results, "movie"),
      );
    case "popularTv":
      return mapResult(await getTVList("popular", locale), (data) =>
        toMediaItems(data.results, "tv"),
      );
    case "topRatedTv":
      return mapResult(await getTVList("top_rated", locale), (data) =>
        toMediaItems(data.results, "tv"),
      );
  }
}

const HERO_SIZE = 8;

/**
 * Hero candidates: today's trending movies and shows that have a backdrop and
 * an overview, in a pseudo-random order seeded by the trending list itself
 * (so it changes as trending changes, while staying prerender-safe).
 */
export async function loadHeroItems(locale: Locale): Promise<TmdbResult<HeroItem[]>> {
  const [combined, movieGenres, tvGenres] = await Promise.all([
    trending("day", locale),
    getGenres("movie", locale),
    getGenres("tv", locale),
  ]);
  if (!combined.ok) return combined;

  const genres = uniqueBy(
    [...(dataOrNull(movieGenres)?.genres ?? []), ...(dataOrNull(tvGenres)?.genres ?? [])],
    (genre) => genre.id,
  );
  const candidates = combined.data.filter((item) => item.backdropPath && item.overview);
  const seed = candidates.reduce((sum, item) => sum + item.id, 0);

  return {
    ok: true,
    data: seededShuffle(candidates, seed)
      .slice(0, HERO_SIZE)
      .map((item) => toHeroItem(item, genres)),
  };
}

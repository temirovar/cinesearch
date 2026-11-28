import "server-only";

import { TMDB_MAX_PAGE } from "@/lib/constants";
import { buildDiscoverQuery } from "@/lib/discover";
import type { Locale } from "@/lib/i18n/config";
import {
  personToItem,
  pickTrailer,
  searchResultToItem,
  toMediaItems,
} from "@/lib/normalize";
import {
  dataOrNull,
  discoverMovies,
  discoverTV,
  getGenres,
  getKeyword,
  getMovieVideos,
  getToday,
  getTVSeason,
  getTVVideos,
  searchMovies,
  searchMulti,
  searchPeople,
  searchTV,
  type TmdbResult,
} from "@/lib/tmdb";
import type {
  MediaItem,
  PagedResult,
  SearchItem,
  SeasonPayload,
  TrailerPayload,
} from "@/types/media";
import type {
  DiscoverFilters,
  Genre,
  Keyword,
  MediaType,
  PaginatedResponse,
  SearchType,
} from "@/types/tmdb";

/** Map the data of a successful result, passing failures through untouched. */
export function mapResult<T, U>(
  result: TmdbResult<T>,
  map: (data: T) => U,
): TmdbResult<U> {
  return result.ok ? { ok: true, data: map(result.data) } : result;
}

function toPaged<T, U>(
  response: PaginatedResponse<T>,
  map: (items: T[]) => U[],
): PagedResult<U> {
  return {
    page: response.page,
    totalPages: Math.min(response.total_pages, TMDB_MAX_PAGE),
    totalResults: response.total_results,
    results: map(response.results ?? []),
  };
}

export async function loadSearch(
  type: SearchType,
  query: string,
  page: number,
  locale: Locale,
): Promise<TmdbResult<PagedResult<SearchItem>>> {
  switch (type) {
    case "movie":
      return mapResult(await searchMovies(query, locale, page), (data) =>
        toPaged(data, (items) => toMediaItems(items, "movie")),
      );
    case "tv":
      return mapResult(await searchTV(query, locale, page), (data) =>
        toPaged(data, (items) => toMediaItems(items, "tv")),
      );
    case "person":
      return mapResult(await searchPeople(query, locale, page), (data) =>
        toPaged(data, (items) => items.map(personToItem)),
      );
    case "multi":
    default:
      return mapResult(await searchMulti(query, locale, page), (data) =>
        toPaged(data, (items) =>
          items
            .map(searchResultToItem)
            .filter((item): item is SearchItem => item !== null),
        ),
      );
  }
}

export async function loadDiscover(
  filters: DiscoverFilters,
  page: number,
  locale: Locale,
): Promise<TmdbResult<PagedResult<MediaItem>>> {
  const query = buildDiscoverQuery(filters, page, await getToday());
  if (filters.type === "movie") {
    return mapResult(await discoverMovies(query, locale), (data) =>
      toPaged(data, (items) => toMediaItems(items, "movie")),
    );
  }
  return mapResult(await discoverTV(query, locale), (data) =>
    toPaged(data, (items) => toMediaItems(items, "tv")),
  );
}

export async function loadTrailer(
  type: MediaType,
  id: number,
  locale: Locale,
): Promise<TmdbResult<TrailerPayload>> {
  const result =
    type === "movie" ? await getMovieVideos(id, locale) : await getTVVideos(id, locale);
  return mapResult(result, (data) => {
    const video = pickTrailer(data.results ?? []);
    return {
      video: video
        ? { key: video.key, name: video.name, site: video.site, type: video.type }
        : null,
    };
  });
}

export async function loadSeason(
  tvId: number,
  seasonNumber: number,
  locale: Locale,
): Promise<TmdbResult<SeasonPayload>> {
  return mapResult(await getTVSeason(tvId, seasonNumber, locale), (season) => ({
    seasonNumber: season.season_number,
    name: season.name,
    overview: season.overview ?? "",
    airDate: season.air_date ?? null,
    episodes: (season.episodes ?? []).map((episode) => ({
      id: episode.id,
      episodeNumber: episode.episode_number,
      name: episode.name,
      overview: episode.overview ?? "",
      stillPath: episode.still_path ?? null,
      airDate: episode.air_date ?? null,
      runtime: episode.runtime ?? null,
      rating: episode.vote_average ?? 0,
      voteCount: episode.vote_count ?? 0,
    })),
  }));
}

/** Genre list for a media type; an empty list when TMDB is unavailable. */
export async function loadGenres(type: MediaType, locale: Locale): Promise<Genre[]> {
  return dataOrNull(await getGenres(type, locale))?.genres ?? [];
}

/** Resolve keyword ids to names (unknown ids are dropped). */
export async function loadKeywords(ids: readonly number[]): Promise<Keyword[]> {
  const results = await Promise.all(ids.map((id) => getKeyword(id)));
  return results
    .map(dataOrNull)
    .filter((keyword): keyword is Keyword => keyword !== null);
}

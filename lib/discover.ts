/**
 * Discover filter ⇄ URL ⇄ TMDB query mapping. Pure and shared by the Discover
 * page, the Genre page and the `/api/discover` route handler.
 */

import { DEFAULT_DISCOVER_FILTERS, RATING_SORT_MIN_VOTES } from "@/lib/constants";
import type { DiscoverFilters, DiscoverSort, MediaType } from "@/types/tmdb";

type DiscoverQuery = Record<string, string | number | boolean>;

/** UI sort option → TMDB `sort_by` value. */
export function toTmdbSort(sort: DiscoverSort, type: MediaType): string {
  switch (sort) {
    case "rating":
      return "vote_average.desc";
    case "release_date":
      return type === "movie" ? "primary_release_date.desc" : "first_air_date.desc";
    case "title":
      return type === "movie" ? "title.asc" : "name.asc";
    case "vote_count":
      return "vote_count.desc";
    case "popularity":
    default:
      return "popularity.desc";
  }
}

const maxDate = (a: string | null, b: string | null) =>
  a && b ? (a > b ? a : b) : (a ?? b);
const minDate = (a: string | null, b: string | null) =>
  a && b ? (a < b ? a : b) : (a ?? b);

/** Build TMDB `/discover/{type}` query params. `today` is YYYY-MM-DD. */
export function buildDiscoverQuery(
  filters: DiscoverFilters,
  page: number,
  today: string,
): DiscoverQuery {
  const isMovie = filters.type === "movie";
  const dateField = isMovie ? "primary_release_date" : "first_air_date";

  const query: DiscoverQuery = {
    page,
    sort_by: toTmdbSort(filters.sort, filters.type),
    include_adult: false,
  };
  if (isMovie) query.include_video = false;
  else query.include_null_first_air_dates = false;

  if (filters.genres.length > 0) query.with_genres = filters.genres.join(",");
  if (filters.keywords.length > 0) query.with_keywords = filters.keywords.join("|");

  let dateFrom = filters.yearFrom ? `${filters.yearFrom}-01-01` : null;
  let dateTo = filters.yearTo ? `${filters.yearTo}-12-31` : null;
  if (filters.release === "released") dateTo = minDate(dateTo, today);
  if (filters.release === "upcoming") dateFrom = maxDate(dateFrom, today);
  if (dateFrom) query[`${dateField}.gte`] = dateFrom;
  if (dateTo) query[`${dateField}.lte`] = dateTo;

  if (filters.ratingMin !== null) query["vote_average.gte"] = filters.ratingMin;
  if (filters.ratingMax !== null) query["vote_average.lte"] = filters.ratingMax;

  // Keep obscure titles with a handful of votes from dominating rating-based results.
  if (filters.sort === "rating") query["vote_count.gte"] = RATING_SORT_MIN_VOTES;
  else if (filters.ratingMin !== null || filters.ratingMax !== null)
    query["vote_count.gte"] = 50;

  if (filters.runtimeMin !== null) query["with_runtime.gte"] = filters.runtimeMin;
  if (filters.runtimeMax !== null) query["with_runtime.lte"] = filters.runtimeMax;
  if (filters.language) query.with_original_language = filters.language;
  if (filters.region) query.with_origin_country = filters.region;

  return query;
}

/** Serialize filters into compact URL params (defaults are omitted). */
export function filtersToSearchParams(filters: DiscoverFilters): URLSearchParams {
  const params = new URLSearchParams();
  params.set("type", filters.type);
  if (filters.genres.length > 0) params.set("genres", filters.genres.join(","));
  if (filters.yearFrom !== null) params.set("from", String(filters.yearFrom));
  if (filters.yearTo !== null) params.set("to", String(filters.yearTo));
  if (filters.ratingMin !== null) params.set("rmin", String(filters.ratingMin));
  if (filters.ratingMax !== null) params.set("rmax", String(filters.ratingMax));
  if (filters.runtimeMin !== null) params.set("tmin", String(filters.runtimeMin));
  if (filters.runtimeMax !== null) params.set("tmax", String(filters.runtimeMax));
  if (filters.language) params.set("lang", filters.language);
  if (filters.region) params.set("region", filters.region);
  if (filters.sort !== DEFAULT_DISCOVER_FILTERS.sort) params.set("sort", filters.sort);
  if (filters.release !== DEFAULT_DISCOVER_FILTERS.release)
    params.set("release", filters.release);
  if (filters.keywords.length > 0) params.set("keywords", filters.keywords.join(","));
  return params;
}

/** Stable key for caching / comparing filter sets. */
export function filtersKey(filters: DiscoverFilters): string {
  return filtersToSearchParams(filters).toString();
}

export function countActiveFilters(filters: DiscoverFilters): number {
  let count = 0;
  if (filters.genres.length > 0) count++;
  if (filters.yearFrom !== null || filters.yearTo !== null) count++;
  if (filters.ratingMin !== null || filters.ratingMax !== null) count++;
  if (filters.runtimeMin !== null || filters.runtimeMax !== null) count++;
  if (filters.language) count++;
  if (filters.region) count++;
  if (filters.release !== "any") count++;
  if (filters.keywords.length > 0) count++;
  return count;
}

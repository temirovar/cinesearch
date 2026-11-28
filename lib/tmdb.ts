import "server-only";

import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";

import { TMDB_LANGUAGE, type Locale } from "@/lib/i18n/config";
import { DEFAULT_IMAGE_BASE_URL, normalizeBaseUrl } from "@/lib/image";
import type {
  ContentRatingsResponse,
  Credit,
  DatedPaginatedResponse,
  ExternalIds,
  GenreListResponse,
  ImagesResponse,
  Keyword,
  MediaType,
  PaginatedResponse,
  ReleaseDatesResponse,
  ReviewsResponse,
  SearchResult,
  TMDBConfiguration,
  TVKeywordsResponse,
  VideosResponse,
  WatchProvidersResponse,
} from "@/types/tmdb";
import type { Movie, MovieDetails, MovieKeywordsResponse } from "@/types/movie";
import type { SeasonDetails, TVDetails, TVShow } from "@/types/tv";
import type {
  Person,
  PersonCombinedCredits,
  PersonDetails,
  PersonImagesResponse,
  PersonMovieCredits,
  PersonTVCredits,
} from "@/types/person";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type TmdbErrorCode =
  | "not_configured"
  | "unauthorized"
  | "not_found"
  | "rate_limited"
  | "upstream"
  | "network";

export interface TmdbError {
  code: TmdbErrorCode;
  status: number;
  message: string;
}

/**
 * Every TMDB call resolves to a result object instead of throwing. Cached
 * functions serialize their return value, so plain objects keep error details
 * intact across the cache boundary (thrown errors would be redacted).
 */
export type TmdbResult<T> = { ok: true; data: T } | { ok: false; error: TmdbError };

type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

/** Cache profiles used for TMDB data (see `cacheLife` presets). */
type CacheProfile = "minutes" | "hours" | "days";

const PROFILE_SECONDS: Record<CacheProfile, number> = {
  minutes: 300,
  hours: 3600,
  days: 86_400,
};

const DEFAULT_BASE_URL = "https://api.themoviedb.org/3";
const DEFAULT_LANGUAGE = "en-US";
const REQUEST_TIMEOUT_MS = 10_000;
const PLACEHOLDER_VALUES = new Set(["your_tmdb_access_token", "your_tmdb_api_key", ""]);

/** Thrown by `expectData` so the nearest error.tsx boundary can render a retry UI. */
export class TmdbRequestError extends Error {
  readonly code: TmdbErrorCode;
  readonly status: number;

  constructor(error: TmdbError) {
    super(error.message);
    this.name = "TmdbRequestError";
    this.code = error.code;
    this.status = error.status;
  }
}

/* -------------------------------------------------------------------------- */
/*                               Core request                                 */
/* -------------------------------------------------------------------------- */

function readEnv(name: string): string | null {
  const value = process.env[name]?.trim() ?? "";
  return PLACEHOLDER_VALUES.has(value) ? null : value;
}

function getCredentials(): { token: string | null; apiKey: string | null } | null {
  const token = readEnv("TMDB_ACCESS_TOKEN");
  const apiKey = readEnv("TMDB_API_KEY");
  if (!token && !apiKey) return null;
  return { token, apiKey };
}

export function isTmdbConfigured(): boolean {
  return getCredentials() !== null;
}

/** HTTPS endpoints, or plain HTTP on localhost (e.g. a local caching proxy or test server). */
const ALLOWED_BASE_URL = /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$))/;

function getBaseUrl(): string {
  const configured = readEnv("TMDB_BASE_URL");
  const base =
    configured && ALLOWED_BASE_URL.test(configured) ? configured : DEFAULT_BASE_URL;
  return base.replace(/\/+$/, "");
}

function errorForStatus(status: number, detail: string | null): TmdbError {
  if (status === 401 || status === 403) {
    return {
      code: "unauthorized",
      status,
      message:
        "TMDB rejected the API credentials. Check TMDB_ACCESS_TOKEN in your environment.",
    };
  }
  if (status === 404) {
    return {
      code: "not_found",
      status,
      message: detail ?? "The requested resource was not found.",
    };
  }
  if (status === 429) {
    return {
      code: "rate_limited",
      status,
      message: "TMDB rate limit reached. Please try again shortly.",
    };
  }
  return {
    code: "upstream",
    status: status >= 500 ? 502 : status,
    message: detail ?? `TMDB responded with status ${status}.`,
  };
}

async function readStatusMessage(response: Response): Promise<string | null> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "status_message" in body) {
      const message = (body as { status_message: unknown }).status_message;
      return typeof message === "string" ? message : null;
    }
  } catch {
    // Body was not JSON — fall through to the generic message.
  }
  return null;
}

let warnedMissingCredentials = false;

/** Structured server log line (picked up by Vercel / any log drain). Never logs secrets. */
function logFailure(path: string, error: TmdbError) {
  if (error.code === "not_found") return;
  if (error.code === "not_configured") {
    if (warnedMissingCredentials) return;
    warnedMissingCredentials = true;
  }
  console.warn(
    JSON.stringify({
      level: "warn",
      msg: "tmdb_request_failed",
      path,
      code: error.code,
      status: error.status,
    }),
  );
}

async function request<T>(
  path: string,
  params: QueryParams,
  revalidate: number,
): Promise<TmdbResult<T>> {
  const credentials = getCredentials();
  if (!credentials) {
    const error: TmdbError = {
      code: "not_configured",
      status: 503,
      message:
        "The TMDB API is not configured. Add TMDB_ACCESS_TOKEN to .env.local (see .env.example) and restart the server.",
    };
    logFailure(path, error);
    return { ok: false, error };
  }

  const url = new URL(`${getBaseUrl()}${path}`);
  url.searchParams.set("language", DEFAULT_LANGUAGE);
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = { accept: "application/json" };
  if (credentials.token) {
    headers.Authorization = `Bearer ${credentials.token}`;
  } else if (credentials.apiKey) {
    url.searchParams.set("api_key", credentials.apiKey);
  }

  try {
    const response = await fetch(url, {
      headers,
      cache: "force-cache",
      next: { revalidate },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      const error = errorForStatus(response.status, await readStatusMessage(response));
      logFailure(path, error);
      return { ok: false, error };
    }

    return { ok: true, data: (await response.json()) as T };
  } catch (cause) {
    const timedOut = cause instanceof Error && cause.name === "TimeoutError";
    const error: TmdbError = {
      code: "network",
      status: 504,
      message: timedOut
        ? "TMDB took too long to respond."
        : "Could not reach the TMDB API.",
    };
    logFailure(path, error);
    return { ok: false, error };
  }
}

/** Successful (and 404) results get the given profile; failures stay short-lived. */
function applyCacheLife(result: TmdbResult<unknown>, profile: CacheProfile) {
  if (!result.ok && result.error.code !== "not_found") {
    // Short-lived: keeps outages or a missing token out of prerendered output,
    // so the affected section is rendered at request time instead.
    cacheLife("seconds");
  } else if (profile === "minutes") {
    cacheLife("minutes");
  } else if (profile === "days") {
    cacheLife("days");
  } else {
    cacheLife("hours");
  }
}

/**
 * Shared cache: titles, people, lists and genres are requested by every visitor,
 * so they live in the remote (cross-instance) cache handler. This keeps TMDB
 * traffic low on serverless hosts, where in-memory caches are per instance.
 */
async function tmdbShared<T>(
  path: string,
  params: QueryParams,
  profile: CacheProfile,
): Promise<TmdbResult<T>> {
  "use cache: remote";
  const result = await request<T>(path, params, PROFILE_SECONDS[profile]);
  applyCacheLife(result, profile);
  return result;
}

/** Search and discover keys are mostly unique, so they stay in the local cache. */
async function tmdbVolatile<T>(
  path: string,
  params: QueryParams,
  profile: CacheProfile,
): Promise<TmdbResult<T>> {
  "use cache";
  const result = await request<T>(path, params, PROFILE_SECONDS[profile]);
  applyCacheLife(result, profile);
  return result;
}

interface FetchOptions {
  profile?: CacheProfile;
  volatile?: boolean;
}

/** English TMDB request. */
async function localized<T>(
  path: string,
  params: QueryParams,
  locale: Locale = "en",
  { profile = "hours", volatile = false }: FetchOptions = {},
): Promise<TmdbResult<T>> {
  void locale;
  const fetcher = volatile ? tmdbVolatile : tmdbShared;
  return fetcher<T>(path, { ...params, language: "en-US" }, profile);
}

/** Language-independent request (ids, images, ratings, providers). */
function neutral<T>(
  path: string,
  params: QueryParams = {},
  profile: CacheProfile = "hours",
) {
  return tmdbShared<T>(path, params, profile);
}

/** Unwrap a result inside a page: 404 → `notFound()`, other failures → error boundary. */
export function expectData<T>(result: TmdbResult<T>): T {
  if (result.ok) return result.data;
  if (result.error.code === "not_found") notFound();
  throw new TmdbRequestError(result.error);
}

/** Unwrap a result for an optional section; failures resolve to `null`. */
export function dataOrNull<T>(result: TmdbResult<T>): T | null {
  return result.ok ? result.data : null;
}

/** ISO 639-1 code of the locale's content language ("ru-RU" → "ru"). */
function languageCode(locale: Locale): string {
  return TMDB_LANGUAGE[locale].primary.slice(0, 2);
}

/* -------------------------------------------------------------------------- */
/*                               Configuration                                */
/* -------------------------------------------------------------------------- */

export function getConfiguration() {
  return neutral<TMDBConfiguration>("/configuration", {}, "days");
}

/**
 * Image base URL (`images.secure_base_url`) from `/configuration`. Never fails:
 * falls back to TMDB's documented base so the root layout can always prerender.
 */
export async function getImageBaseUrl(): Promise<string> {
  "use cache";
  cacheLife("days");
  if (!isTmdbConfigured()) return DEFAULT_IMAGE_BASE_URL;
  const result = await request<TMDBConfiguration>(
    "/configuration",
    {},
    PROFILE_SECONDS.days,
  );
  return result.ok
    ? normalizeBaseUrl(result.data.images.secure_base_url)
    : DEFAULT_IMAGE_BASE_URL;
}

/** Today's date (UTC, YYYY-MM-DD), cached so prerendering stays deterministic. */
export async function getToday(): Promise<string> {
  "use cache";
  cacheLife("hours");
  return new Date().toISOString().slice(0, 10);
}

/* -------------------------------------------------------------------------- */
/*                                  Trending                                  */
/* -------------------------------------------------------------------------- */

export function getTrendingMovies(window: "day" | "week", locale: Locale) {
  return localized<PaginatedResponse<Movie>>(`/trending/movie/${window}`, {}, locale);
}

export function getTrendingTV(window: "day" | "week", locale: Locale) {
  return localized<PaginatedResponse<TVShow>>(`/trending/tv/${window}`, {}, locale);
}

/* -------------------------------------------------------------------------- */
/*                                   Movies                                   */
/* -------------------------------------------------------------------------- */

export type MovieListType = "popular" | "top_rated" | "now_playing" | "upcoming";

export function getMovieList(list: MovieListType, locale: Locale, page = 1) {
  return localized<DatedPaginatedResponse<Movie>>(`/movie/${list}`, { page }, locale);
}

export function getMovieDetails(id: number, locale: Locale) {
  return localized<MovieDetails>(`/movie/${id}`, {}, locale);
}

export function getMovieCredits(id: number, locale: Locale) {
  return localized<Credit>(`/movie/${id}/credits`, {}, locale);
}

export function getMovieVideos(id: number, locale: Locale) {
  return neutral<VideosResponse>(`/movie/${id}/videos`, {
    language: TMDB_LANGUAGE[locale].primary,
    include_video_language: `${languageCode(locale)},en`,
  });
}

export function getMovieImages(id: number, locale: Locale) {
  return neutral<ImagesResponse>(`/movie/${id}/images`, {
    include_image_language: `${languageCode(locale)},en,null`,
  });
}

/** Reviews are user-written and almost all in English, so they are not localized. */
export function getMovieReviews(id: number, page = 1) {
  return neutral<ReviewsResponse>(`/movie/${id}/reviews`, { page });
}

/**
 * "More like this": TMDB recommendations (based on what viewers watched
 * together) are far more relevant than /similar (keyword overlap), which is
 * only used when a title has no recommendations yet.
 */
async function similarTitles<T>(
  kind: "movie" | "tv",
  id: number,
  locale: Locale,
  page: number,
) {
  const recommended = await localized<PaginatedResponse<T>>(
    `/${kind}/${id}/recommendations`,
    { page },
    locale,
  );
  if (recommended.ok && recommended.data.results.length > 0) return recommended;
  return localized<PaginatedResponse<T>>(`/${kind}/${id}/similar`, { page }, locale);
}

export function getMovieSimilar(id: number, locale: Locale, page = 1) {
  return similarTitles<Movie>("movie", id, locale, page);
}

export function getMovieKeywords(id: number) {
  return neutral<MovieKeywordsResponse>(`/movie/${id}/keywords`, {}, "days");
}

export function getMovieExternalIds(id: number) {
  return neutral<ExternalIds>(`/movie/${id}/external_ids`, {}, "days");
}

export function getMovieWatchProviders(id: number) {
  return neutral<WatchProvidersResponse>(`/movie/${id}/watch/providers`);
}

export function getMovieReleaseDates(id: number) {
  return neutral<ReleaseDatesResponse>(`/movie/${id}/release_dates`, {}, "days");
}

/* -------------------------------------------------------------------------- */
/*                                  TV shows                                  */
/* -------------------------------------------------------------------------- */

export type TVListType = "popular" | "top_rated";

export function getTVList(list: TVListType, locale: Locale, page = 1) {
  return localized<PaginatedResponse<TVShow>>(`/tv/${list}`, { page }, locale);
}

export function getTVDetails(id: number, locale: Locale) {
  return localized<TVDetails>(`/tv/${id}`, {}, locale);
}

export function getTVCredits(id: number, locale: Locale) {
  return localized<Credit>(`/tv/${id}/credits`, {}, locale);
}

export function getTVVideos(id: number, locale: Locale) {
  return neutral<VideosResponse>(`/tv/${id}/videos`, {
    language: TMDB_LANGUAGE[locale].primary,
    include_video_language: `${languageCode(locale)},en`,
  });
}

export function getTVImages(id: number, locale: Locale) {
  return neutral<ImagesResponse>(`/tv/${id}/images`, {
    include_image_language: `${languageCode(locale)},en,null`,
  });
}

export function getTVReviews(id: number, page = 1) {
  return neutral<ReviewsResponse>(`/tv/${id}/reviews`, { page });
}

export function getTVSimilar(id: number, locale: Locale, page = 1) {
  return similarTitles<TVShow>("tv", id, locale, page);
}

export function getTVKeywords(id: number) {
  return neutral<TVKeywordsResponse>(`/tv/${id}/keywords`, {}, "days");
}

export function getTVExternalIds(id: number) {
  return neutral<ExternalIds>(`/tv/${id}/external_ids`, {}, "days");
}

export function getTVWatchProviders(id: number) {
  return neutral<WatchProvidersResponse>(`/tv/${id}/watch/providers`);
}

export function getTVContentRatings(id: number) {
  return neutral<ContentRatingsResponse>(`/tv/${id}/content_ratings`, {}, "days");
}

export function getTVSeason(id: number, seasonNumber: number, locale: Locale) {
  return localized<SeasonDetails>(`/tv/${id}/season/${seasonNumber}`, {}, locale);
}

/* -------------------------------------------------------------------------- */
/*                               Search & Discover                            */
/* -------------------------------------------------------------------------- */

const searchParamsFor = (query: string, page: number) => ({
  query,
  page,
  include_adult: false,
});
const VOLATILE: FetchOptions = { profile: "minutes", volatile: true };

export function searchMulti(query: string, locale: Locale, page = 1) {
  return localized<PaginatedResponse<SearchResult>>(
    "/search/multi",
    searchParamsFor(query, page),
    locale,
    VOLATILE,
  );
}

export function searchMovies(query: string, locale: Locale, page = 1) {
  return localized<PaginatedResponse<Movie>>(
    "/search/movie",
    searchParamsFor(query, page),
    locale,
    VOLATILE,
  );
}

export function searchTV(query: string, locale: Locale, page = 1) {
  return localized<PaginatedResponse<TVShow>>(
    "/search/tv",
    searchParamsFor(query, page),
    locale,
    VOLATILE,
  );
}

export function searchPeople(query: string, locale: Locale, page = 1) {
  return localized<PaginatedResponse<Person>>(
    "/search/person",
    searchParamsFor(query, page),
    locale,
    VOLATILE,
  );
}

export function discoverMovies(params: QueryParams, locale: Locale) {
  return localized<PaginatedResponse<Movie>>("/discover/movie", params, locale, {
    volatile: true,
  });
}

export function discoverTV(params: QueryParams, locale: Locale) {
  return localized<PaginatedResponse<TVShow>>("/discover/tv", params, locale, {
    volatile: true,
  });
}

export function getKeyword(id: number) {
  return neutral<Keyword>(`/keyword/${id}`, {}, "days");
}

/* -------------------------------------------------------------------------- */
/*                                   Genres                                   */
/* -------------------------------------------------------------------------- */

export function getGenres(type: MediaType, locale: Locale) {
  return localized<GenreListResponse>(`/genre/${type}/list`, {}, locale, {
    profile: "days",
  });
}

/* -------------------------------------------------------------------------- */
/*                                   People                                   */
/* -------------------------------------------------------------------------- */

export function getPopularPeople(locale: Locale, page = 1) {
  return localized<PaginatedResponse<Person>>("/person/popular", { page }, locale);
}

export function getPersonDetails(id: number, locale: Locale) {
  return localized<PersonDetails>(`/person/${id}`, {}, locale);
}

export function getPersonMovieCredits(id: number, locale: Locale) {
  return localized<PersonMovieCredits>(`/person/${id}/movie_credits`, {}, locale);
}

export function getPersonTVCredits(id: number, locale: Locale) {
  return localized<PersonTVCredits>(`/person/${id}/tv_credits`, {}, locale);
}

export function getPersonCombinedCredits(id: number, locale: Locale) {
  return localized<PersonCombinedCredits>(`/person/${id}/combined_credits`, {}, locale);
}

export function getPersonImages(id: number) {
  return neutral<PersonImagesResponse>(`/person/${id}/images`, {}, "days");
}

export function getPersonExternalIds(id: number) {
  return neutral<ExternalIds>(`/person/${id}/external_ids`, {}, "days");
}

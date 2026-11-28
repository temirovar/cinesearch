/**
 * Shared TMDB API response types.
 * Entity-specific types live in movie.ts, tv.ts and person.ts.
 */

import type { Movie } from "./movie";
import type { TVShow } from "./tv";
import type { Person } from "./person";

export type MediaType = "movie" | "tv";
export type SearchType = "multi" | "movie" | "tv" | "person";

export interface PaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

/** `/movie/now_playing` and `/movie/upcoming` also return the date window. */
export interface DatedPaginatedResponse<T> extends PaginatedResponse<T> {
  dates?: { maximum: string; minimum: string };
}

export interface Genre {
  id: number;
  name: string;
}

export interface GenreListResponse {
  genres: Genre[];
}

export interface TMDBImage {
  aspect_ratio: number;
  file_path: string;
  height: number;
  width: number;
  iso_639_1: string | null;
  vote_average: number;
  vote_count: number;
}

export interface ImagesResponse {
  id: number;
  backdrops: TMDBImage[];
  posters: TMDBImage[];
  logos: TMDBImage[];
}

export interface Video {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  key: string;
  name: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
}

export interface VideosResponse {
  id: number;
  results: Video[];
}

export interface ReviewAuthorDetails {
  name: string;
  username: string;
  avatar_path: string | null;
  rating: number | null;
}

export interface Review {
  id: string;
  author: string;
  author_details: ReviewAuthorDetails;
  content: string;
  created_at: string;
  updated_at: string;
  url: string;
}

export interface ReviewsResponse extends PaginatedResponse<Review> {
  id: number;
}

export interface CastCredit {
  id: number;
  name: string;
  original_name?: string;
  character: string;
  profile_path: string | null;
  order: number;
  credit_id: string;
  known_for_department: string;
  gender?: number;
  popularity?: number;
}

export interface CrewCredit {
  id: number;
  name: string;
  original_name?: string;
  job: string;
  department: string;
  profile_path: string | null;
  credit_id: string;
  known_for_department?: string;
  popularity?: number;
}

/** Response of `/movie/{id}/credits` and `/tv/{id}/credits`. */
export interface Credit {
  id: number;
  cast: CastCredit[];
  crew: CrewCredit[];
}

export interface Keyword {
  id: number;
  name: string;
}

export interface ExternalIds {
  id?: number;
  imdb_id?: string | null;
  facebook_id?: string | null;
  instagram_id?: string | null;
  twitter_id?: string | null;
  wikidata_id?: string | null;
  tiktok_id?: string | null;
  youtube_id?: string | null;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  iso_639_1: string;
  name: string;
  english_name: string;
}

export interface TMDBConfiguration {
  images: {
    base_url: string;
    secure_base_url: string;
    backdrop_sizes: string[];
    logo_sizes: string[];
    poster_sizes: string[];
    profile_sizes: string[];
    still_sizes: string[];
  };
  change_keys: string[];
}

/** A single `/search/multi` (or trending "all") result. */
export type SearchResult =
  | (Movie & { media_type: "movie" })
  | (TVShow & { media_type: "tv" })
  | (Person & { media_type: "person" });

export type DiscoverSort =
  "popularity" | "rating" | "release_date" | "title" | "vote_count";
export type ReleaseStatus = "any" | "released" | "upcoming";

/** Normalized Discover filters, shared by the Discover page, Genre page and API route. */
export interface DiscoverFilters {
  type: MediaType;
  genres: number[];
  yearFrom: number | null;
  yearTo: number | null;
  ratingMin: number | null;
  ratingMax: number | null;
  runtimeMin: number | null;
  runtimeMax: number | null;
  language: string | null;
  region: string | null;
  sort: DiscoverSort;
  release: ReleaseStatus;
  /** TMDB keyword ids (`with_keywords`), set from clickable keyword badges. */
  keywords: number[];
}

/** `/tv/{id}/keywords` lists keywords under `results` (movies use `keywords`). */
export interface TVKeywordsResponse {
  id: number;
  results: Keyword[];
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
}

export interface WatchProviderRegion {
  link: string;
  flatrate?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
}

/** Response of `/movie/{id}/watch/providers` and `/tv/{id}/watch/providers` (JustWatch data). */
export interface WatchProvidersResponse {
  id: number;
  results: Record<string, WatchProviderRegion>;
}

/** Response of `/movie/{id}/release_dates`. */
export interface ReleaseDatesResponse {
  id: number;
  results: {
    iso_3166_1: string;
    release_dates: {
      certification: string;
      type: number;
      release_date: string;
      note?: string;
    }[];
  }[];
}

/** Response of `/tv/{id}/content_ratings`. */
export interface ContentRatingsResponse {
  id: number;
  results: { iso_3166_1: string; rating: string }[];
}

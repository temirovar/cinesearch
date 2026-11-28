/**
 * Normalized, UI-facing shapes. Server code maps raw TMDB responses into these
 * so client components receive small, consistent payloads.
 */

import type { MediaType } from "./tmdb";

/** Minimum data needed to render a poster card. */
export interface CardMedia {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  rating: number;
  year: string;
}

export interface MediaItem extends CardMedia {
  backdropPath: string | null;
  overview: string;
  genreIds: number[];
  voteCount: number;
  popularity: number;
}

export interface HeroItem extends MediaItem {
  genres: { id: number; name: string }[];
}

export interface PersonItem {
  id: number;
  mediaType: "person";
  name: string;
  profilePath: string | null;
  department: string;
  knownFor: string[];
}

export type SearchItem = MediaItem | PersonItem;

/** Paginated payload returned by our own `/api/*` route handlers. */
export interface PagedResult<T> {
  page: number;
  totalPages: number;
  totalResults: number;
  results: T[];
}

/** Error payload returned by our own `/api/*` route handlers. */
export interface ApiErrorBody {
  error: { code: string; message: string };
}

export interface TrailerPayload {
  video: { key: string; name: string; site: string; type: string } | null;
}

export interface EpisodeItem {
  id: number;
  episodeNumber: number;
  name: string;
  overview: string;
  stillPath: string | null;
  airDate: string | null;
  runtime: number | null;
  rating: number;
  voteCount: number;
}

export interface SeasonPayload {
  seasonNumber: number;
  name: string;
  overview: string;
  airDate: string | null;
  episodes: EpisodeItem[];
}

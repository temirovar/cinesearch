/**
 * Pure mappers from raw TMDB payloads to the small UI-facing shapes in
 * types/media.ts. Safe on both server and client.
 */

import { getYear } from "@/lib/utils";
import type { HeroItem, MediaItem, PersonItem, SearchItem } from "@/types/media";
import type { Movie } from "@/types/movie";
import type { Person } from "@/types/person";
import type { Genre, MediaType, SearchResult, Video } from "@/types/tmdb";
import type { TVShow } from "@/types/tv";

export function movieToMediaItem(movie: Movie): MediaItem {
  return {
    id: movie.id,
    mediaType: "movie",
    title: movie.title || movie.original_title || "Untitled",
    posterPath: movie.poster_path ?? null,
    backdropPath: movie.backdrop_path ?? null,
    rating: movie.vote_average ?? 0,
    voteCount: movie.vote_count ?? 0,
    popularity: movie.popularity ?? 0,
    year: getYear(movie.release_date),
    overview: movie.overview ?? "",
    genreIds: movie.genre_ids ?? [],
  };
}

export function tvToMediaItem(show: TVShow): MediaItem {
  return {
    id: show.id,
    mediaType: "tv",
    title: show.name || show.original_name || "Untitled",
    posterPath: show.poster_path ?? null,
    backdropPath: show.backdrop_path ?? null,
    rating: show.vote_average ?? 0,
    voteCount: show.vote_count ?? 0,
    popularity: show.popularity ?? 0,
    year: getYear(show.first_air_date),
    overview: show.overview ?? "",
    genreIds: show.genre_ids ?? [],
  };
}

export function toMediaItems(items: readonly Movie[], type: "movie"): MediaItem[];
export function toMediaItems(items: readonly TVShow[], type: "tv"): MediaItem[];
export function toMediaItems(
  items: readonly (Movie | TVShow)[],
  type: MediaType,
): MediaItem[] {
  return type === "movie"
    ? (items as Movie[]).map(movieToMediaItem)
    : (items as TVShow[]).map(tvToMediaItem);
}

export function personToItem(person: Person): PersonItem {
  return {
    id: person.id,
    mediaType: "person",
    name: person.name,
    profilePath: person.profile_path ?? null,
    department: person.known_for_department ?? "",
    knownFor: (person.known_for ?? [])
      .map((item) => (item.media_type === "movie" ? item.title : item.name))
      .filter(Boolean)
      .slice(0, 3),
  };
}

export function searchResultToItem(result: SearchResult): SearchItem | null {
  switch (result.media_type) {
    case "movie":
      return movieToMediaItem(result);
    case "tv":
      return tvToMediaItem(result);
    case "person":
      return personToItem(result);
    default:
      return null;
  }
}

export function toHeroItem(item: MediaItem, genres: readonly Genre[]): HeroItem {
  const byId = new Map(genres.map((genre) => [genre.id, genre]));
  return {
    ...item,
    genres: item.genreIds
      .map((id) => byId.get(id))
      .filter((genre): genre is Genre => Boolean(genre))
      .slice(0, 3),
  };
}

const VIDEO_TYPE_RANK: Record<string, number> = {
  Trailer: 0,
  Teaser: 1,
  Clip: 2,
  Featurette: 3,
  "Behind the Scenes": 4,
};

/** YouTube videos ordered from most to least trailer-like. */
export function sortVideos(videos: readonly Video[]): Video[] {
  return videos
    .filter((video) => video.site === "YouTube" && Boolean(video.key))
    .sort((a, b) => {
      const rank = (VIDEO_TYPE_RANK[a.type] ?? 9) - (VIDEO_TYPE_RANK[b.type] ?? 9);
      if (rank !== 0) return rank;
      if (a.official !== b.official) return a.official ? -1 : 1;
      return (b.published_at ?? "").localeCompare(a.published_at ?? "");
    });
}

/**
 * Best trailer: official YouTube trailer → any YouTube trailer → teaser → the
 * most relevant remaining YouTube video.
 */
export function pickTrailer(videos: readonly Video[]): Video | null {
  return sortVideos(videos)[0] ?? null;
}

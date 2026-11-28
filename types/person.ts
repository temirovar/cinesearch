import type { Movie } from "./movie";
import type { TVShow } from "./tv";
import type { TMDBImage } from "./tmdb";

export type KnownForItem =
  (Movie & { media_type: "movie" }) | (TVShow & { media_type: "tv" });

/** Person as returned by `/search/person` and `/search/multi`. */
export interface Person {
  id: number;
  name: string;
  original_name?: string;
  profile_path: string | null;
  known_for_department: string;
  popularity: number;
  gender: number;
  adult: boolean;
  known_for?: KnownForItem[];
  media_type?: "person";
}

/** Response of `/person/{id}`. */
export interface PersonDetails {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  known_for_department: string;
  also_known_as: string[];
  gender: number;
  popularity: number;
  homepage: string | null;
  imdb_id: string | null;
}

export interface PersonMovieCast extends Movie {
  character: string;
  credit_id: string;
  order?: number;
}

export interface PersonMovieCrew extends Movie {
  job: string;
  department: string;
  credit_id: string;
}

export interface PersonTVCast extends TVShow {
  character: string;
  credit_id: string;
  episode_count?: number;
}

export interface PersonTVCrew extends TVShow {
  job: string;
  department: string;
  credit_id: string;
  episode_count?: number;
}

/** Response of `/person/{id}/movie_credits`. */
export interface PersonMovieCredits {
  id: number;
  cast: PersonMovieCast[];
  crew: PersonMovieCrew[];
}

/** Response of `/person/{id}/tv_credits`. */
export interface PersonTVCredits {
  id: number;
  cast: PersonTVCast[];
  crew: PersonTVCrew[];
}

export type CombinedCastCredit =
  (PersonMovieCast & { media_type: "movie" }) | (PersonTVCast & { media_type: "tv" });

export type CombinedCrewCredit =
  (PersonMovieCrew & { media_type: "movie" }) | (PersonTVCrew & { media_type: "tv" });

/** Response of `/person/{id}/combined_credits`. */
export interface PersonCombinedCredits {
  id: number;
  cast: CombinedCastCredit[];
  crew: CombinedCrewCredit[];
}

/** Response of `/person/{id}/images`. */
export interface PersonImagesResponse {
  id: number;
  profiles: TMDBImage[];
}

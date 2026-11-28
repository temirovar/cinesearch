import type {
  Genre,
  ProductionCompany,
  ProductionCountry,
  SpokenLanguage,
  CrewCredit,
} from "./tmdb";

/** TV show as returned in list endpoints (popular, trending, discover, search...). */
export interface TVShow {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  original_language: string;
  origin_country: string[];
  adult?: boolean;
  media_type?: "tv";
}

export interface Network {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface TVCreator {
  id: number;
  name: string;
  profile_path: string | null;
  credit_id: string;
}

export interface SeasonSummary {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  vote_average: number;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  still_path: string | null;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
  episode_type?: string;
  crew?: CrewCredit[];
}

/** Response of `/tv/{id}/season/{season_number}`. */
export interface SeasonDetails {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  air_date: string | null;
  vote_average: number;
  episodes: Episode[];
}

/** Response of `/tv/{id}`. */
export interface TVDetails extends Omit<TVShow, "genre_ids" | "media_type"> {
  genres: Genre[];
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  last_air_date: string | null;
  status: string;
  type: string;
  tagline: string | null;
  homepage: string | null;
  in_production: boolean;
  networks: Network[];
  created_by: TVCreator[];
  seasons: SeasonSummary[];
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
  last_episode_to_air: Episode | null;
  next_episode_to_air: Episode | null;
}

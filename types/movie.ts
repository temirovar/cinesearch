import type {
  Genre,
  ProductionCompany,
  ProductionCountry,
  SpokenLanguage,
  Keyword,
} from "./tmdb";

/** Movie as returned in list endpoints (popular, trending, discover, search...). */
export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  original_language: string;
  adult: boolean;
  video: boolean;
  media_type?: "movie";
}

export interface MovieCollection {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

/** Response of `/movie/{id}`. */
export interface MovieDetails extends Omit<Movie, "genre_ids" | "media_type"> {
  genres: Genre[];
  runtime: number | null;
  tagline: string | null;
  budget: number;
  revenue: number;
  status: string;
  homepage: string | null;
  imdb_id: string | null;
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
  belongs_to_collection: MovieCollection | null;
  origin_country?: string[];
}

/** Response of `/movie/{id}/keywords`. */
export interface MovieKeywordsResponse {
  id: number;
  keywords: Keyword[];
}

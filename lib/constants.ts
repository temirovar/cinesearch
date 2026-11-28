import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import type {
  DiscoverFilters,
  DiscoverSort,
  ReleaseStatus,
  SearchType,
} from "@/types/tmdb";

export const SITE_NAME = "CineSearch";

/** Required TMDB attribution — kept verbatim (English) in every locale. */
export const TMDB_ATTRIBUTION =
  "This product uses the TMDB API but is not endorsed or certified by TMDB.";

type NavKey = Exclude<
  keyof Dictionary["nav"],
  | "skipToContent"
  | "main"
  | "mobile"
  | "openMenu"
  | "closeMenu"
  | "searchShortcut"
  | "homeLink"
  | "language"
>;

export const NAV_LINKS: readonly { href: string; key: NavKey }[] = [
  { href: "/", key: "home" },
  { href: "/search", key: "search" },
  { href: "/discover", key: "discover" },
  { href: "/watchlist", key: "watchlist" },
  { href: "/favorites", key: "favorites" },
];

/** Stable TMDB genre ids used by the home page rows. */
export const GENRE_IDS = {
  action: 28,
  comedy: 35,
  horror: 27,
} as const;

/** Movie ↔ TV equivalents for genres whose names differ between the two lists. */
export const GENRE_EQUIVALENTS: Record<"movie" | "tv", Record<number, number>> = {
  movie: {
    28: 10759, // Action → Action & Adventure
    12: 10759, // Adventure → Action & Adventure
    878: 10765, // Science Fiction → Sci-Fi & Fantasy
    14: 10765, // Fantasy → Sci-Fi & Fantasy
    10752: 10768, // War → War & Politics
  },
  tv: {
    10759: 28,
    10765: 878,
    10768: 10752,
  },
};

export const SEARCH_TABS: readonly {
  value: SearchType;
  key: "all" | "movies" | "tvShows" | "people";
}[] = [
  { value: "multi", key: "all" },
  { value: "movie", key: "movies" },
  { value: "tv", key: "tvShows" },
  { value: "person", key: "people" },
];

export const SEARCH_SUGGESTIONS = ["Inception", "Breaking Bad", "Interstellar"] as const;
export const SEARCH_DEBOUNCE_MS = 500;
export const MAX_SEARCH_QUERY_LENGTH = 100;

/** TMDB never returns pages above 500 for list/discover endpoints. */
export const TMDB_MAX_PAGE = 500;

export const MIN_YEAR = 1900;
export const RUNTIME_MAX = 240;
export const RUNTIME_STEP = 15;

export const SORT_VALUES: readonly DiscoverSort[] = [
  "popularity",
  "rating",
  "release_date",
  "title",
  "vote_count",
];

export const RELEASE_VALUES: readonly ReleaseStatus[] = ["any", "released", "upcoming"];

/** Minimum vote count applied when sorting by rating, so 1-vote titles don't dominate. */
export const RATING_SORT_MIN_VOTES = 200;

/** Original-language filter options (ISO 639-1). Labels are localized with Intl.DisplayNames. */
export const LANGUAGE_CODES = [
  "en",
  "es",
  "fr",
  "de",
  "it",
  "pt",
  "ru",
  "uz",
  "tr",
  "ja",
  "ko",
  "zh",
  "cn",
  "hi",
  "ta",
  "te",
  "ar",
  "fa",
  "sv",
  "da",
  "no",
  "nl",
  "pl",
  "th",
  "id",
] as const;

/** Country-of-origin filter options (ISO 3166-1). Labels are localized with Intl.DisplayNames. */
export const REGION_CODES = [
  "US",
  "GB",
  "CA",
  "AU",
  "FR",
  "DE",
  "IT",
  "ES",
  "RU",
  "UZ",
  "TR",
  "IN",
  "JP",
  "KR",
  "CN",
  "HK",
  "BR",
  "MX",
  "AR",
  "SE",
  "DK",
  "NO",
  "NG",
  "EG",
  "TH",
] as const;

export const DEFAULT_DISCOVER_FILTERS: DiscoverFilters = {
  type: "movie",
  genres: [],
  yearFrom: null,
  yearTo: null,
  ratingMin: null,
  ratingMax: null,
  runtimeMin: null,
  runtimeMax: null,
  language: null,
  region: null,
  sort: "popularity",
  release: "any",
  keywords: [],
};

export const RATING_FILTER_VALUES = ["5", "6", "7", "8"] as const;

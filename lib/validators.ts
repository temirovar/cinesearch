/**
 * Input parsing and validation for URL search params and API route queries.
 * Every value coming from the URL is treated as untrusted.
 */

import {
  DEFAULT_DISCOVER_FILTERS,
  MAX_SEARCH_QUERY_LENGTH,
  MIN_YEAR,
  RUNTIME_MAX,
  TMDB_MAX_PAGE,
} from "@/lib/constants";
import { clamp } from "@/lib/utils";
import type {
  DiscoverFilters,
  DiscoverSort,
  MediaType,
  ReleaseStatus,
  SearchType,
} from "@/types/tmdb";

export type ParamRecord = Record<string, string | string[] | undefined>;
export type ParamSource = URLSearchParams | ParamRecord;

export function getParam(source: ParamSource, key: string): string | undefined {
  if (source instanceof URLSearchParams) return source.get(key) ?? undefined;
  const value = source[key];
  return Array.isArray(value) ? value[0] : value;
}

/** Convert a Next.js `searchParams` record into URLSearchParams. */
export function toURLSearchParams(record: ParamRecord): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (Array.isArray(value)) value.forEach((entry) => params.append(key, entry));
    else if (value !== undefined) params.set(key, value);
  }
  return params;
}

export function isMediaType(value: unknown): value is MediaType {
  return value === "movie" || value === "tv";
}

export function parseMediaType(value: string | undefined | null): MediaType | null {
  return isMediaType(value) ? value : null;
}

const SEARCH_TYPES: readonly SearchType[] = ["multi", "movie", "tv", "person"];

export function parseSearchType(value: string | undefined | null): SearchType {
  return SEARCH_TYPES.includes(value as SearchType) ? (value as SearchType) : "multi";
}

/** Strict integer parse within bounds; returns null when invalid or out of range. */
export function parseInteger(
  value: string | undefined | null,
  min: number,
  max: number,
): number | null {
  if (value === undefined || value === null || !/^-?\d+$/.test(value.trim())) return null;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

/** Positive TMDB id (movie, tv, person, genre). */
export function parseId(value: string | undefined | null): number | null {
  return parseInteger(value, 1, 999_999_999);
}

export function parsePage(value: string | undefined | null): number {
  return parseInteger(value, 1, TMDB_MAX_PAGE) ?? 1;
}

export function parseQuery(value: string | undefined | null): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_SEARCH_QUERY_LENGTH);
}

function parseDecimal(
  value: string | undefined,
  min: number,
  max: number,
): number | null {
  if (value === undefined || !/^\d+(\.\d+)?$/.test(value.trim())) return null;
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return null;
  return clamp(Math.round(parsed * 2) / 2, min, max);
}

const SORTS: readonly DiscoverSort[] = [
  "popularity",
  "rating",
  "release_date",
  "title",
  "vote_count",
];
const RELEASES: readonly ReleaseStatus[] = ["any", "released", "upcoming"];

export function isDiscoverSort(value: unknown): value is DiscoverSort {
  return SORTS.includes(value as DiscoverSort);
}

export function isReleaseStatus(value: unknown): value is ReleaseStatus {
  return RELEASES.includes(value as ReleaseStatus);
}

const LANGUAGE_CODE = /^[a-z]{2}$/;
const REGION_CODE = /^[A-Z]{2}$/;

function parseIdList(value: string | undefined, max: number): number[] {
  if (!value) return [];
  const ids = value
    .split(",")
    .map((part) => parseId(part))
    .filter((id): id is number => id !== null);
  return [...new Set(ids)].slice(0, max);
}

/**
 * Parse Discover filters from URL params:
 * `type, genres, from, to, rmin, rmax, tmin, tmax, lang, region, sort, release`.
 */
export function parseDiscoverFilters(
  source: ParamSource,
  currentYear: number,
): DiscoverFilters {
  const type = parseMediaType(getParam(source, "type")) ?? DEFAULT_DISCOVER_FILTERS.type;
  const maxYear = currentYear + 5;

  let yearFrom = parseInteger(getParam(source, "from"), MIN_YEAR, maxYear);
  let yearTo = parseInteger(getParam(source, "to"), MIN_YEAR, maxYear);
  if (yearFrom !== null && yearTo !== null && yearFrom > yearTo)
    [yearFrom, yearTo] = [yearTo, yearFrom];

  let ratingMin = parseDecimal(getParam(source, "rmin"), 0, 10);
  let ratingMax = parseDecimal(getParam(source, "rmax"), 0, 10);
  if (ratingMin !== null && ratingMax !== null && ratingMin > ratingMax)
    [ratingMin, ratingMax] = [ratingMax, ratingMin];

  let runtimeMin = parseInteger(getParam(source, "tmin"), 0, RUNTIME_MAX);
  let runtimeMax = parseInteger(getParam(source, "tmax"), 0, RUNTIME_MAX);
  if (runtimeMin !== null && runtimeMax !== null && runtimeMin > runtimeMax) {
    [runtimeMin, runtimeMax] = [runtimeMax, runtimeMin];
  }

  const language = getParam(source, "lang")?.toLowerCase();
  const region = getParam(source, "region")?.toUpperCase();
  const sort = getParam(source, "sort");
  const release = getParam(source, "release");

  return {
    type,
    genres: parseIdList(getParam(source, "genres"), 10),
    yearFrom,
    yearTo,
    ratingMin: ratingMin === 0 ? null : ratingMin,
    ratingMax: ratingMax === 10 ? null : ratingMax,
    runtimeMin: runtimeMin === 0 ? null : runtimeMin,
    runtimeMax: runtimeMax === RUNTIME_MAX ? null : runtimeMax,
    language: language && LANGUAGE_CODE.test(language) ? language : null,
    region: region && REGION_CODE.test(region) ? region : null,
    sort: isDiscoverSort(sort) ? sort : DEFAULT_DISCOVER_FILTERS.sort,
    release: isReleaseStatus(release) ? release : DEFAULT_DISCOVER_FILTERS.release,
    keywords: parseIdList(getParam(source, "keywords"), 5),
  };
}

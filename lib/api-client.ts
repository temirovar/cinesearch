/**
 * Typed browser-side client for CineSearch's own route handlers.
 * Client components never talk to TMDB directly — only to these allowlisted endpoints.
 */

import { filtersToSearchParams } from "@/lib/discover";
import type { Locale } from "@/lib/i18n/config";
import { isRecord } from "@/lib/utils";
import type {
  MediaItem,
  PagedResult,
  SearchItem,
  SeasonPayload,
  TrailerPayload,
} from "@/types/media";
import type { DiscoverFilters, MediaType, SearchType } from "@/types/tmdb";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function readError(body: unknown): { code: string; message: string } | null {
  if (!isRecord(body) || !isRecord(body.error)) return null;
  const { code, message } = body.error;
  return typeof code === "string" && typeof message === "string"
    ? { code, message }
    : null;
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { signal, headers: { accept: "application/json" } });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "Network error. Check your connection and try again.",
      0,
      "network",
    );
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const details = readError(body);
    throw new ApiError(
      details?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      details?.code ?? "unknown",
    );
  }
  return body as T;
}

export function fetchSearch(
  params: { query: string; type: SearchType; page: number; locale: Locale },
  signal?: AbortSignal,
): Promise<PagedResult<SearchItem>> {
  const search = new URLSearchParams({
    q: params.query,
    type: params.type,
    page: String(params.page),
    locale: params.locale,
  });
  return getJson(`/api/search?${search.toString()}`, signal);
}

export function fetchDiscover(
  filters: DiscoverFilters,
  page: number,
  locale: Locale,
  signal?: AbortSignal,
): Promise<PagedResult<MediaItem>> {
  const search = filtersToSearchParams(filters);
  search.set("page", String(page));
  search.set("locale", locale);
  return getJson(`/api/discover?${search.toString()}`, signal);
}

export function fetchTrailer(
  type: MediaType,
  id: number,
  locale: Locale,
  signal?: AbortSignal,
): Promise<TrailerPayload> {
  return getJson(`/api/trailer?type=${type}&id=${id}&locale=${locale}`, signal);
}

export function fetchSeason(
  tvId: number,
  season: number,
  locale: Locale,
  signal?: AbortSignal,
): Promise<SeasonPayload> {
  return getJson(`/api/season?tvId=${tvId}&season=${season}&locale=${locale}`, signal);
}

/** Localized, user-facing message for a failed API call. */
export function describeApiError(
  error: unknown,
  messages: Record<string, string>,
  fallback: string,
): string {
  if (error instanceof ApiError) return messages[error.code] ?? fallback;
  return fallback;
}

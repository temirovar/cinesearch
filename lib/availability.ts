/**
 * Pure helpers for regional data: where-to-watch providers and age ratings.
 */

import type {
  ContentRatingsResponse,
  ReleaseDatesResponse,
  WatchProvider,
  WatchProvidersResponse,
} from "@/types/tmdb";

export type WatchKind = "flatrate" | "free" | "ads" | "rent" | "buy";

export interface WatchSummary {
  region: string;
  /** TMDB's "watch" page for the title in that region (JustWatch deep links). */
  link: string | null;
  groups: {
    kind: WatchKind;
    providers: { id: number; name: string; logoPath: string | null }[];
  }[];
}

const WATCH_KINDS: readonly WatchKind[] = ["flatrate", "free", "ads", "rent", "buy"];

function toProviders(list: WatchProvider[] | undefined) {
  return [...(list ?? [])]
    .sort((a, b) => a.display_priority - b.display_priority)
    .slice(0, 12)
    .map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoPath: provider.logo_path ?? null,
    }));
}

/**
 * Providers for the first region (in preference order) that has any; when none
 * do, returns an empty summary for the preferred region so the UI can say so.
 */
export function pickWatchProviders(
  response: WatchProvidersResponse | null,
  regions: readonly string[],
): WatchSummary | null {
  if (!response || regions.length === 0) return null;
  for (const region of regions) {
    const entry = response.results?.[region];
    if (!entry) continue;
    const groups = WATCH_KINDS.map((kind) => ({
      kind,
      providers: toProviders(entry[kind]),
    })).filter((group) => group.providers.length > 0);
    if (groups.length > 0) return { region, link: entry.link ?? null, groups };
  }
  return { region: regions[0], link: null, groups: [] };
}

/** Theatrical first, then digital, limited, premiere, physical, TV. */
const RELEASE_TYPE_ORDER = [3, 4, 2, 1, 5, 6];

export function pickMovieCertification(
  response: ReleaseDatesResponse | null,
  regions: readonly string[],
): string | null {
  if (!response) return null;
  for (const region of regions) {
    const entry = response.results?.find((result) => result.iso_3166_1 === region);
    if (!entry) continue;
    const dates = [...entry.release_dates].sort(
      (a, b) => RELEASE_TYPE_ORDER.indexOf(a.type) - RELEASE_TYPE_ORDER.indexOf(b.type),
    );
    const certification = dates.map((date) => date.certification?.trim()).find(Boolean);
    if (certification) return certification;
  }
  return null;
}

export function pickTVRating(
  response: ContentRatingsResponse | null,
  regions: readonly string[],
): string | null {
  if (!response) return null;
  for (const region of regions) {
    const rating = response.results
      ?.find((result) => result.iso_3166_1 === region)
      ?.rating?.trim();
    if (rating) return rating;
  }
  return null;
}

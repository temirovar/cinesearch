/**
 * Person credit helpers (pure): "Known for" selection and filmography rows.
 */

import { movieToMediaItem, tvToMediaItem } from "@/lib/normalize";
import { getYear, uniqueBy } from "@/lib/utils";
import type { MediaItem } from "@/types/media";
import type {
  PersonCombinedCredits,
  PersonMovieCredits,
  PersonTVCredits,
} from "@/types/person";
import type { MediaType } from "@/types/tmdb";

/** Talk shows and news programmes are excluded from "Known for". */
const EXCLUDED_TV_GENRES = new Set([10767, 10763]);
const SELF_ROLE = /\b(himself|herself|themselves|self)\b/i;

export function getKnownFor(
  credits: PersonCombinedCredits | null,
  department: string,
  limit = 20,
): MediaItem[] {
  if (!credits) return [];
  const pool =
    department === "Acting" ? credits.cast : [...credits.crew, ...credits.cast];

  const items = pool
    .filter((credit) => {
      if (
        credit.media_type === "tv" &&
        credit.genre_ids?.some((id) => EXCLUDED_TV_GENRES.has(id))
      )
        return false;
      if ("character" in credit && SELF_ROLE.test(credit.character ?? "")) return false;
      return true;
    })
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0))
    .map((credit) =>
      credit.media_type === "movie" ? movieToMediaItem(credit) : tvToMediaItem(credit),
    );

  return uniqueBy(items, (item) => `${item.mediaType}-${item.id}`).slice(0, limit);
}

/** One credit on a title: a character (cast) or a job (crew), optionally with an episode count. */
export interface FilmographyRole {
  kind: "cast" | "crew";
  value: string;
  episodes?: number;
}

export interface FilmographyRow {
  key: string;
  id: number;
  mediaType: MediaType;
  title: string;
  year: string;
  date: string;
  roles: FilmographyRole[];
  popularity: number;
}

type RowInput = Omit<FilmographyRow, "key" | "roles"> & { role: FilmographyRole | null };

function addRow(rows: Map<string, FilmographyRow>, { role, ...entry }: RowInput) {
  const key = `${entry.mediaType}-${entry.id}`;
  const existing = rows.get(key);
  if (existing) {
    const duplicate = existing.roles.some(
      (item) => item.kind === role?.kind && item.value === role?.value,
    );
    if (role && !duplicate) existing.roles.push(role);
    return;
  }
  rows.set(key, { key, ...entry, roles: role ? [role] : [] });
}

const castRole = (
  character: string | undefined,
  episodes?: number,
): FilmographyRole | null =>
  character?.trim() || episodes
    ? { kind: "cast", value: character?.trim() ?? "", episodes }
    : null;

const crewRole = (job: string | undefined): FilmographyRole | null =>
  job?.trim() ? { kind: "crew", value: job.trim() } : null;

/** Merge movie and TV credits (cast + crew) into one row per title. */
export function buildFilmography(
  movieCredits: PersonMovieCredits | null,
  tvCredits: PersonTVCredits | null,
): FilmographyRow[] {
  const rows = new Map<string, FilmographyRow>();
  const movie = (credit: {
    id: number;
    title: string;
    release_date: string;
    popularity?: number;
  }) => ({
    id: credit.id,
    mediaType: "movie" as const,
    title: credit.title,
    year: getYear(credit.release_date),
    date: credit.release_date ?? "",
    popularity: credit.popularity ?? 0,
  });
  const show = (credit: {
    id: number;
    name: string;
    first_air_date: string;
    popularity?: number;
  }) => ({
    id: credit.id,
    mediaType: "tv" as const,
    title: credit.name,
    year: getYear(credit.first_air_date),
    date: credit.first_air_date ?? "",
    popularity: credit.popularity ?? 0,
  });

  for (const credit of movieCredits?.cast ?? [])
    addRow(rows, { ...movie(credit), role: castRole(credit.character) });
  for (const credit of movieCredits?.crew ?? [])
    addRow(rows, { ...movie(credit), role: crewRole(credit.job) });
  for (const credit of tvCredits?.cast ?? []) {
    addRow(rows, {
      ...show(credit),
      role: castRole(credit.character, credit.episode_count),
    });
  }
  for (const credit of tvCredits?.crew ?? [])
    addRow(rows, { ...show(credit), role: crewRole(credit.job) });

  return [...rows.values()];
}

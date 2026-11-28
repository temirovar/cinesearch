import { isRecord } from "@/lib/utils";
import type { LibraryItemInput, WatchlistItem } from "@/types/store";
import type { MediaType } from "@/types/tmdb";

const MAX_ITEMS = 500;

function isLibraryItem(value: unknown): value is WatchlistItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    Number.isInteger(value.id) &&
    (value.mediaType === "movie" || value.mediaType === "tv") &&
    typeof value.title === "string" &&
    (value.posterPath === null || typeof value.posterPath === "string") &&
    typeof value.rating === "number" &&
    typeof value.year === "string" &&
    typeof value.addedAt === "string"
  );
}

/** Validate data read back from localStorage; drops malformed and duplicate entries. */
export function sanitizeItems(value: unknown): WatchlistItem[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const items: WatchlistItem[] = [];
  for (const entry of value) {
    if (!isLibraryItem(entry)) continue;
    const key = itemKey(entry.id, entry.mediaType);
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(entry);
    if (items.length >= MAX_ITEMS) break;
  }
  return items;
}

export function itemKey(id: number, mediaType: MediaType): string {
  return `${mediaType}:${id}`;
}

export function hasItem(
  items: readonly WatchlistItem[],
  id: number,
  mediaType: MediaType,
): boolean {
  return items.some((item) => item.id === id && item.mediaType === mediaType);
}

export function createItem(input: LibraryItemInput): WatchlistItem {
  return {
    id: input.id,
    mediaType: input.mediaType,
    title: input.title,
    posterPath: input.posterPath,
    rating: input.rating,
    year: input.year,
    addedAt: new Date().toISOString(),
  };
}

/** Persisted-state merge that validates whatever was stored. */
export function mergePersisted<S extends { items: WatchlistItem[] }>(
  persisted: unknown,
  current: S,
): S {
  const items = isRecord(persisted) ? sanitizeItems(persisted.items) : [];
  return { ...current, items };
}

/**
 * Merge imported entries into an existing list: invalid and already-saved
 * titles are skipped, existing entries keep their position.
 */
export function mergeImported(
  existing: readonly WatchlistItem[],
  incoming: unknown,
): { items: WatchlistItem[]; added: number; skipped: number } {
  const candidates = sanitizeItems(incoming);
  const keys = new Set(existing.map((item) => itemKey(item.id, item.mediaType)));
  const fresh = candidates.filter((item) => !keys.has(itemKey(item.id, item.mediaType)));
  const items = [...existing, ...fresh].slice(0, MAX_ITEMS);
  const added = items.length - existing.length;
  return { items, added, skipped: candidates.length - added };
}

/** Read the item list from a CineSearch export file ({ items: [...] }) or a bare array. */
export function itemsFromExport(data: unknown): unknown {
  if (Array.isArray(data)) return data;
  return isRecord(data) ? data.items : undefined;
}

export const LIBRARY_LIMIT = MAX_ITEMS;

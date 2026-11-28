import type { MediaType } from "./tmdb";

export type WatchlistItem = {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  rating: number;
  year: string;
  addedAt: string;
};

/** Favorites share the exact same shape as watchlist entries. */
export type FavoriteItem = WatchlistItem;

/** Payload accepted by the add actions — `addedAt` is stamped by the store. */
export type LibraryItemInput = Omit<WatchlistItem, "addedAt">;

export type LibrarySort = "added" | "title" | "rating";
export type LibraryFilter = "all" | MediaType;

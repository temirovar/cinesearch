import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { LibraryItemInput, WatchlistItem } from "@/types/store";
import type { MediaType } from "@/types/tmdb";

import {
  LIBRARY_LIMIT,
  createItem,
  hasItem,
  mergeImported,
  mergePersisted,
} from "./libraryUtils";

export const WATCHLIST_STORAGE_KEY = "cinesearch-watchlist";

interface WatchlistState {
  items: WatchlistItem[];
  /** True once localStorage has been read on the client (prevents hydration mismatches). */
  hasHydrated: boolean;
  /** Returns false when the item was already present (duplicates are ignored). */
  addToWatchlist: (item: LibraryItemInput) => boolean;
  removeFromWatchlist: (id: number, mediaType: MediaType) => void;
  isInWatchlist: (id: number, mediaType: MediaType) => boolean;
  clearWatchlist: () => void;
  /** Merge items from an export file; returns how many were added / skipped. */
  importWatchlist: (data: unknown) => { added: number; skipped: number };
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      addToWatchlist: (item) => {
        if (hasItem(get().items, item.id, item.mediaType)) return false;
        set((state) => ({
          items: [createItem(item), ...state.items].slice(0, LIBRARY_LIMIT),
        }));
        return true;
      },
      removeFromWatchlist: (id, mediaType) =>
        set((state) => ({
          items: state.items.filter(
            (entry) => !(entry.id === id && entry.mediaType === mediaType),
          ),
        })),
      isInWatchlist: (id, mediaType) => hasItem(get().items, id, mediaType),
      clearWatchlist: () => set({ items: [] }),
      importWatchlist: (data) => {
        const { items, added, skipped } = mergeImported(get().items, data);
        if (added > 0) set({ items });
        return { added, skipped };
      },
    }),
    {
      name: WATCHLIST_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: mergePersisted,
      // Rehydrated manually after mount by <StoreHydration />, so the server render
      // and the first client render always match.
      skipHydration: true,
    },
  ),
);

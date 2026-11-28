import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { FavoriteItem, LibraryItemInput } from "@/types/store";
import type { MediaType } from "@/types/tmdb";

import {
  LIBRARY_LIMIT,
  createItem,
  hasItem,
  mergeImported,
  mergePersisted,
} from "./libraryUtils";

export const FAVORITES_STORAGE_KEY = "cinesearch-favorites";

interface FavoritesState {
  items: FavoriteItem[];
  /** True once localStorage has been read on the client (prevents hydration mismatches). */
  hasHydrated: boolean;
  /** Returns false when the item was already present (duplicates are ignored). */
  addToFavorites: (item: LibraryItemInput) => boolean;
  removeFromFavorites: (id: number, mediaType: MediaType) => void;
  isInFavorites: (id: number, mediaType: MediaType) => boolean;
  clearFavorites: () => void;
  /** Merge items from an export file; returns how many were added / skipped. */
  importFavorites: (data: unknown) => { added: number; skipped: number };
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      addToFavorites: (item) => {
        if (hasItem(get().items, item.id, item.mediaType)) return false;
        set((state) => ({
          items: [createItem(item), ...state.items].slice(0, LIBRARY_LIMIT),
        }));
        return true;
      },
      removeFromFavorites: (id, mediaType) =>
        set((state) => ({
          items: state.items.filter(
            (entry) => !(entry.id === id && entry.mediaType === mediaType),
          ),
        })),
      isInFavorites: (id, mediaType) => hasItem(get().items, id, mediaType),
      clearFavorites: () => set({ items: [] }),
      importFavorites: (data) => {
        const { items, added, skipped } = mergeImported(get().items, data);
        if (added > 0) set({ items });
        return { added, skipped };
      },
    }),
    {
      name: FAVORITES_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: mergePersisted,
      skipHydration: true,
    },
  ),
);

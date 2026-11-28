import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { LibraryItemInput, WatchlistItem } from "@/types/store";

import { createItem, mergePersisted } from "./libraryUtils";

export const RECENT_STORAGE_KEY = "cinesearch-recent";
export const RECENT_LIMIT = 20;

interface RecentState {
  /** Most recently viewed first; `addedAt` is the time of the last visit. */
  items: WatchlistItem[];
  hasHydrated: boolean;
  /** Record a detail-page visit (moves an existing entry to the front). */
  addRecent: (item: LibraryItemInput) => void;
  clearRecent: () => void;
}

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      addRecent: (item) =>
        set((state) => ({
          items: [
            createItem(item),
            ...state.items.filter(
              (entry) => !(entry.id === item.id && entry.mediaType === item.mediaType),
            ),
          ].slice(0, RECENT_LIMIT),
        })),
      clearRecent: () => set({ items: [] }),
    }),
    {
      name: RECENT_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: mergePersisted,
      skipHydration: true,
    },
  ),
);

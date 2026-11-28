"use client";

import { useEffect } from "react";

import { FAVORITES_STORAGE_KEY, useFavoritesStore } from "@/store/favoritesStore";
import { RECENT_STORAGE_KEY, useRecentStore } from "@/store/recentStore";
import { WATCHLIST_STORAGE_KEY, useWatchlistStore } from "@/store/watchlistStore";

interface HydratableStore {
  persist: { rehydrate: () => Promise<void> | void };
  setState(partial: { hasHydrated: boolean }): void;
}

const STORES: Record<string, HydratableStore> = {
  [WATCHLIST_STORAGE_KEY]: useWatchlistStore,
  [FAVORITES_STORAGE_KEY]: useFavoritesStore,
  [RECENT_STORAGE_KEY]: useRecentStore,
};

async function rehydrate(store: HydratableStore) {
  try {
    await store.persist.rehydrate();
  } finally {
    store.setState({ hasHydrated: true });
  }
}

/**
 * Loads the persisted watchlist / favorites / recently viewed lists after mount
 * (stores use `skipHydration`) and keeps them in sync across browser tabs.
 */
export function StoreHydration() {
  useEffect(() => {
    Object.values(STORES).forEach((store) => void rehydrate(store));

    const onStorage = (event: StorageEvent) => {
      const store = event.key ? STORES[event.key] : undefined;
      if (store) void rehydrate(store);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}

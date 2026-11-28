"use client";

import { useCallback } from "react";

import { useI18n } from "@/providers/I18nProvider";
import { useToast } from "@/providers/ToastProvider";
import { useWatchlistStore } from "@/store/watchlistStore";
import type { CardMedia } from "@/types/media";

export function toLibraryInput(media: CardMedia) {
  return {
    id: media.id,
    mediaType: media.mediaType,
    title: media.title,
    posterPath: media.posterPath,
    rating: media.rating,
    year: media.year,
  };
}

/** Full watchlist access (list pages). `hasHydrated` is false until localStorage is read. */
export function useWatchlist() {
  const items = useWatchlistStore((state) => state.items);
  const hasHydrated = useWatchlistStore((state) => state.hasHydrated);
  const remove = useWatchlistStore((state) => state.removeFromWatchlist);
  const clear = useWatchlistStore((state) => state.clearWatchlist);
  const importItems = useWatchlistStore((state) => state.importWatchlist);
  return { items, hasHydrated, remove, clear, importItems };
}

/** Toggle a single title in the watchlist, with toast feedback. */
export function useWatchlistToggle(media: CardMedia) {
  const { toast } = useToast();
  const { dict } = useI18n();
  const hasHydrated = useWatchlistStore((state) => state.hasHydrated);
  const inWatchlist = useWatchlistStore((state) =>
    state.items.some(
      (item) => item.id === media.id && item.mediaType === media.mediaType,
    ),
  );
  const addToWatchlist = useWatchlistStore((state) => state.addToWatchlist);
  const removeFromWatchlist = useWatchlistStore((state) => state.removeFromWatchlist);

  const toggle = useCallback(() => {
    if (inWatchlist) {
      removeFromWatchlist(media.id, media.mediaType);
      toast({
        title: dict.toast.removedFromWatchlist,
        description: media.title,
        icon: "watchlist-remove",
      });
    } else {
      addToWatchlist(toLibraryInput(media));
      toast({
        title: dict.toast.addedToWatchlist,
        description: media.title,
        variant: "success",
        icon: "watchlist",
      });
    }
  }, [inWatchlist, media, addToWatchlist, removeFromWatchlist, toast, dict]);

  return { inWatchlist: hasHydrated && inWatchlist, hasHydrated, toggle };
}

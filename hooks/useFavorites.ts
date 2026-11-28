"use client";

import { useCallback } from "react";

import { useI18n } from "@/providers/I18nProvider";
import { useToast } from "@/providers/ToastProvider";
import { useFavoritesStore } from "@/store/favoritesStore";
import type { CardMedia } from "@/types/media";

import { toLibraryInput } from "./useWatchlist";

/** Full favorites access (list pages). `hasHydrated` is false until localStorage is read. */
export function useFavorites() {
  const items = useFavoritesStore((state) => state.items);
  const hasHydrated = useFavoritesStore((state) => state.hasHydrated);
  const remove = useFavoritesStore((state) => state.removeFromFavorites);
  const clear = useFavoritesStore((state) => state.clearFavorites);
  const importItems = useFavoritesStore((state) => state.importFavorites);
  return { items, hasHydrated, remove, clear, importItems };
}

/** Toggle a single title in favorites, with toast feedback. */
export function useFavoriteToggle(media: CardMedia) {
  const { toast } = useToast();
  const { dict } = useI18n();
  const hasHydrated = useFavoritesStore((state) => state.hasHydrated);
  const isFavorite = useFavoritesStore((state) =>
    state.items.some(
      (item) => item.id === media.id && item.mediaType === media.mediaType,
    ),
  );
  const addToFavorites = useFavoritesStore((state) => state.addToFavorites);
  const removeFromFavorites = useFavoritesStore((state) => state.removeFromFavorites);

  const toggle = useCallback(() => {
    if (isFavorite) {
      removeFromFavorites(media.id, media.mediaType);
      toast({
        title: dict.toast.removedFromFavorites,
        description: media.title,
        icon: "favorite-remove",
      });
    } else {
      addToFavorites(toLibraryInput(media));
      toast({
        title: dict.toast.addedToFavorites,
        description: media.title,
        variant: "success",
        icon: "favorite",
      });
    }
  }, [isFavorite, media, addToFavorites, removeFromFavorites, toast, dict]);

  return { isFavorite: hasHydrated && isFavorite, hasHydrated, toggle };
}

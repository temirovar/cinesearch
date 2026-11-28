"use client";

import { useEffect } from "react";

import { toLibraryInput } from "@/hooks/useWatchlist";
import { useRecentStore } from "@/store/recentStore";
import type { CardMedia } from "@/types/media";

/** Records a detail-page visit in the "Recently Viewed" history (renders nothing). */
export function TrackRecentlyViewed({ item }: { item: CardMedia }) {
  const hasHydrated = useRecentStore((state) => state.hasHydrated);
  const addRecent = useRecentStore((state) => state.addRecent);
  const { id, mediaType, title, posterPath, rating, year } = item;

  useEffect(() => {
    // Wait for localStorage to load first, so the visit isn't overwritten by rehydration.
    if (!hasHydrated) return;
    addRecent(toLibraryInput({ id, mediaType, title, posterPath, rating, year }));
  }, [hasHydrated, addRecent, id, mediaType, title, posterPath, rating, year]);

  return null;
}

"use client";

import { History } from "lucide-react";

import { useI18n } from "@/providers/I18nProvider";
import { useRecentStore } from "@/store/recentStore";

import { MediaRow } from "./MediaRow";

/**
 * "Recently Viewed" row, filled from localStorage after hydration. Placed below
 * the first rows so its late appearance never shifts visible content.
 */
export function RecentlyViewedRow() {
  const { dict } = useI18n();
  const items = useRecentStore((state) => state.items);
  const hasHydrated = useRecentStore((state) => state.hasHydrated);
  const clearRecent = useRecentStore((state) => state.clearRecent);

  if (!hasHydrated || items.length === 0) return null;

  return (
    <MediaRow
      title={dict.home.recentlyViewed}
      items={items}
      action={
        <button
          type="button"
          onClick={clearRecent}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-white"
        >
          <History className="h-4 w-4" aria-hidden="true" />
          {dict.home.clearRecent}
        </button>
      }
    />
  );
}

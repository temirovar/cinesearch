"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { fetchDiscover } from "@/lib/api-client";
import { filtersKey } from "@/lib/discover";
import { useLocale } from "@/providers/I18nProvider";
import type { MediaItem, PagedResult } from "@/types/media";
import type { DiscoverFilters } from "@/types/tmdb";

export interface InitialDiscover {
  filters: DiscoverFilters;
  data: PagedResult<MediaItem>;
}

/** Infinite TMDB discover through `/api/discover` (also powers the genre pages). */
export function useDiscover(filters: DiscoverFilters, initial?: InitialDiscover | null) {
  const locale = useLocale();
  const key = filtersKey(filters);
  const matchesInitial = initial && filtersKey(initial.filters) === key;

  return useInfiniteQuery({
    queryKey: ["discover", locale, key],
    queryFn: ({ pageParam, signal }) => fetchDiscover(filters, pageParam, locale, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    initialData: matchesInitial ? { pages: [initial.data], pageParams: [1] } : undefined,
  });
}

"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { fetchSearch } from "@/lib/api-client";
import { useLocale } from "@/providers/I18nProvider";
import type { PagedResult, SearchItem } from "@/types/media";
import type { SearchType } from "@/types/tmdb";

export interface InitialSearch {
  query: string;
  type: SearchType;
  data: PagedResult<SearchItem>;
}

/** Infinite TMDB search through `/api/search`. Disabled for empty queries. */
export function useSearch(
  query: string,
  type: SearchType,
  initial?: InitialSearch | null,
) {
  const locale = useLocale();
  const matchesInitial = initial && initial.query === query && initial.type === type;

  return useInfiniteQuery({
    queryKey: ["search", locale, type, query],
    queryFn: ({ pageParam, signal }) =>
      fetchSearch({ query, type, page: pageParam, locale }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: query.length > 0,
    initialData: matchesInitial ? { pages: [initial.data], pageParams: [1] } : undefined,
  });
}

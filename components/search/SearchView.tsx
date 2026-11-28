"use client";

import { Flame } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { MediaGrid } from "@/components/media/MediaGrid";
import { SEARCH_DEBOUNCE_MS, SEARCH_SUGGESTIONS } from "@/lib/constants";
import { parseQuery } from "@/lib/validators";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearch, type InitialSearch } from "@/hooks/useSearch";
import { useI18n } from "@/providers/I18nProvider";
import type { MediaItem } from "@/types/media";
import type { SearchType } from "@/types/tmdb";

import { SearchBar } from "./SearchBar";
import { SearchResults } from "./SearchResults";
import { SearchTabs } from "./SearchTabs";

interface SearchViewProps {
  initialQuery: string;
  initialType: SearchType;
  initialData: InitialSearch | null;
  trending: MediaItem[];
}

/** Keeps `?q=&type=` in the address bar without triggering a server round trip. */
function syncUrl(query: string, type: SearchType) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (type !== "multi") params.set("type", type);
  const search = params.toString();
  const next = `${window.location.pathname}${search ? `?${search}` : ""}`;
  if (next !== `${window.location.pathname}${window.location.search}`) {
    window.history.replaceState(window.history.state, "", next);
  }
}

export function SearchView({
  initialQuery,
  initialType,
  initialData,
  trending,
}: SearchViewProps) {
  const { dict } = useI18n();
  const [input, setInput] = useState(initialQuery);
  const [type, setType] = useState<SearchType>(initialType);
  const debounced = useDebouncedValue(input, SEARCH_DEBOUNCE_MS);
  const query = parseQuery(debounced);
  const resultsId = useId();

  const search = useSearch(query, type, initialData);

  useEffect(() => {
    syncUrl(query, type);
  }, [query, type]);

  return (
    <div>
      <SearchBar value={input} onChange={setInput} />
      <div className="mt-4">
        <SearchTabs value={type} onChange={setType} controls={resultsId} />
      </div>

      {query ? (
        <SearchResults
          id={resultsId}
          query={query}
          search={search}
          onSuggestion={setInput}
        />
      ) : (
        <div id={resultsId} className="mt-8 space-y-8">
          <div>
            <p className="text-sm text-muted">{dict.search.popular}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SEARCH_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setInput(suggestion)}
                  className="rounded-full border border-white/20 px-4 py-1.5 text-sm text-white transition-colors hover:border-white hover:bg-white/10"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
          {trending.length > 0 && (
            <section aria-labelledby="trending-heading">
              <h2
                id="trending-heading"
                className="mb-4 flex items-center gap-2 text-xl font-bold text-white sm:text-2xl"
              >
                <Flame className="h-5 w-5 text-primary" aria-hidden="true" />
                {dict.search.trendingWeek}
              </h2>
              <MediaGrid items={trending} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}

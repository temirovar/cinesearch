"use client";

import { SearchX } from "lucide-react";

import { MediaGrid } from "@/components/media/MediaGrid";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadMore } from "@/components/ui/LoadMore";
import { MediaGridSkeleton } from "@/components/ui/Skeleton";
import { describeApiError } from "@/lib/api-client";
import { SEARCH_SUGGESTIONS } from "@/lib/constants";
import { plural } from "@/lib/i18n/format";
import { uniqueBy } from "@/lib/utils";
import type { useSearch } from "@/hooks/useSearch";
import { useI18n } from "@/providers/I18nProvider";

interface SearchResultsProps {
  id: string;
  query: string;
  search: ReturnType<typeof useSearch>;
  onSuggestion: (query: string) => void;
}

export function SearchResults({ id, query, search, onSuggestion }: SearchResultsProps) {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = search;

  const pages = data?.pages ?? [];
  const items = uniqueBy(
    pages.flatMap((page) => page.results),
    (item) => `${item.mediaType}-${item.id}`,
  );
  const total = pages[0]?.totalResults ?? 0;

  const { locale, dict } = useI18n();
  let body: React.ReactNode;
  if (isPending) {
    body = <MediaGridSkeleton count={12} label={dict.common.loadingResults} />;
  } else if (isError) {
    body = (
      <ErrorState
        title={dict.search.failed}
        message={describeApiError(error, dict.errors.api, dict.search.failedMessage)}
        onRetry={() => void refetch()}
      />
    );
  } else if (items.length === 0) {
    body = (
      <EmptyState
        icon={SearchX}
        title={dict.search.noResults}
        description={
          <>
            {dict.search.trySearching}{" "}
            {SEARCH_SUGGESTIONS.map((suggestion, index) => (
              <span key={suggestion}>
                <button
                  type="button"
                  onClick={() => onSuggestion(suggestion)}
                  className="font-medium text-white underline-offset-2 hover:underline"
                >
                  {suggestion}
                </button>
                {index < SEARCH_SUGGESTIONS.length - 1 ? ", " : "."}
              </span>
            ))}
          </>
        }
        action={
          <Button variant="secondary" size="sm" onClick={() => onSuggestion("")}>
            {dict.search.clear}
          </Button>
        }
      />
    );
  } else {
    body = (
      <>
        <MediaGrid items={items} eagerCount={6} />
        <LoadMore
          hasMore={Boolean(hasNextPage)}
          loading={isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
        />
      </>
    );
  }

  return (
    <div id={id} role="tabpanel" className="mt-6">
      <p
        className="mb-4 min-h-5 text-sm text-muted"
        aria-live="polite"
        aria-atomic="true"
      >
        {!isPending && !isError && (
          <>
            {plural(locale, total, dict.search.results)}{" "}
            <span className="font-semibold text-white">&ldquo;{query}&rdquo;</span>
          </>
        )}
      </p>
      {body}
    </div>
  );
}

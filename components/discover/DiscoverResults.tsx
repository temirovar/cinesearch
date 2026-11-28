"use client";

import { Clapperboard } from "lucide-react";
import type { ReactNode } from "react";

import { MediaGrid } from "@/components/media/MediaGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadMore } from "@/components/ui/LoadMore";
import { MediaGridSkeleton } from "@/components/ui/Skeleton";
import type { useDiscover } from "@/hooks/useDiscover";
import { describeApiError } from "@/lib/api-client";
import { plural } from "@/lib/i18n/format";
import { uniqueBy } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

interface DiscoverResultsProps {
  discover: ReturnType<typeof useDiscover>;
  emptyAction?: ReactNode;
  /** Optional toolbar rendered next to the results count. */
  toolbar?: ReactNode;
}

/** Results grid with count, infinite scroll and loading / error / empty states. */
export function DiscoverResults({
  discover,
  emptyAction,
  toolbar,
}: DiscoverResultsProps) {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
  } = discover;
  const { locale, dict } = useI18n();
  const t = dict.discover;

  const pages = data?.pages ?? [];
  const items = uniqueBy(
    pages.flatMap((page) => page.results),
    (item) => `${item.mediaType}-${item.id}`,
  );
  const total = pages[0]?.totalResults ?? 0;

  return (
    <div className="min-w-0 flex-1">
      <div className="mb-4 flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite" aria-atomic="true">
          {isPending ? t.loading : isError ? "" : plural(locale, total, t.titlesFound)}
        </p>
        {toolbar}
      </div>

      {isPending ? (
        <MediaGridSkeleton count={15} label={dict.common.loadingResults} />
      ) : isError ? (
        <ErrorState
          title={t.loadFailed}
          message={describeApiError(error, dict.errors.api, dict.errors.message)}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title={t.noMatch}
          description={t.noMatchHint}
          action={emptyAction}
        />
      ) : (
        <div
          className={
            isFetching && !isFetchingNextPage
              ? "opacity-60 transition-opacity"
              : undefined
          }
        >
          <MediaGrid items={items} eagerCount={5} />
          <LoadMore
            hasMore={Boolean(hasNextPage)}
            loading={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
          />
        </div>
      )}
    </div>
  );
}

"use client";

import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useI18n } from "@/providers/I18nProvider";

import { Button } from "./Button";
import { Spinner } from "./Spinner";

interface LoadMoreProps {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  /** Shown once every page has been loaded. */
  endLabel?: string;
}

/**
 * Infinite-scroll footer: auto-loads when scrolled near, with a visible
 * "Load more" button for keyboard and assistive-technology users.
 */
export function LoadMore({ hasMore, loading, onLoadMore, endLabel }: LoadMoreProps) {
  const { dict } = useI18n();
  const sentinelRef = useInfiniteScroll<HTMLDivElement>({
    enabled: hasMore && !loading,
    onLoadMore,
  });

  return (
    <div ref={sentinelRef} className="mt-10 flex min-h-12 items-center justify-center">
      {loading ? (
        <Spinner className="h-7 w-7 text-muted" label={dict.common.loadingMore} />
      ) : hasMore ? (
        <Button variant="secondary" onClick={onLoadMore}>
          {dict.common.loadMore}
        </Button>
      ) : (
        <p className="text-sm text-subtle">{endLabel ?? dict.common.endOfList}</p>
      )}
    </div>
  );
}

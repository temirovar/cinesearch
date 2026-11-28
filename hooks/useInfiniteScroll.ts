"use client";

import { useEffect, useRef } from "react";

interface Options {
  enabled: boolean;
  onLoadMore: () => void;
  rootMargin?: string;
}

/**
 * Calls `onLoadMore` when the returned sentinel element approaches the viewport.
 * Pair it with a visible "Load more" button as a keyboard/AT-friendly fallback.
 */
export function useInfiniteScroll<T extends HTMLElement>({
  enabled,
  onLoadMore,
  rootMargin = "600px",
}: Options) {
  const sentinelRef = useRef<T | null>(null);
  const callbackRef = useRef(onLoadMore);

  useEffect(() => {
    callbackRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!enabled || !node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callbackRef.current();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return sentinelRef;
}

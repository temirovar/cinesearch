"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

import { CARD_SIZES_ROW, MediaCard } from "@/components/media/MediaCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ROW_ITEM_CLASSES } from "@/components/ui/Skeleton";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { CardMedia } from "@/types/media";

interface ContentRowProps {
  title: string;
  href?: string;
  /** Server-rendered `<li>` items — use ROW_ITEM_CLASSES for the responsive visible-item count. */
  children: ReactNode;
  /**
   * Further cards, rendered only once the user starts browsing the row. Keeps the
   * initial HTML and hydration work small on pages with many rows.
   */
  moreItems?: readonly CardMedia[];
  /** Optional action rendered next to the "See All" link (e.g. "Clear history"). */
  action?: ReactNode;
  className?: string;
}

/**
 * Netflix-style horizontal row: native scroll-snap (touch/trackpad friendly, no
 * layout shift) plus previous/next buttons for mouse users.
 */
export function ContentRow({
  title,
  href,
  children,
  moreItems = [],
  action,
  className,
}: ContentRowProps) {
  const { dict } = useI18n();
  const headingId = useId();
  const scrollerRef = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [edges, setEdges] = useState({ start: true, end: false });
  const [expanded, setExpanded] = useState(false);

  const updateEdges = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const next = {
      start: scroller.scrollLeft <= 4,
      end: scroller.scrollLeft >= maxScroll - 4,
    };
    setEdges((current) =>
      current.start === next.start && current.end === next.end ? current : next,
    );
    if (scroller.scrollLeft > 0) setExpanded(true);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(scroller);
    scroller.addEventListener("scroll", updateEdges, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", updateEdges);
    };
  }, [updateEdges]);

  const scrollByPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setExpanded(true);
    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.9,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const arrowClass =
    "absolute inset-y-4 z-30 hidden w-10 items-center justify-center text-white opacity-0 transition-opacity duration-200 hover:bg-black/70 focus-visible:opacity-100 group-hover/row:opacity-100 sm:flex lg:w-12";
  const showNext = !edges.end || (!expanded && moreItems.length > 0);

  return (
    <section aria-labelledby={headingId} className={cn("relative", className)}>
      <div className="flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-12">
        <SectionHeading
          id={headingId}
          title={title}
          href={href}
          linkLabel={dict.common.seeAll}
          className="mb-0 flex-1"
        />
        {action}
      </div>
      <div className="group/row relative">
        {!edges.start && (
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            className={cn(
              arrowClass,
              "left-0 bg-gradient-to-r from-background/90 to-transparent",
            )}
            aria-label={fmt(dict.home.scrollLeft, { title })}
          >
            <ChevronLeft className="h-8 w-8" aria-hidden="true" />
          </button>
        )}
        <ul
          ref={scrollerRef}
          onFocus={() => setExpanded(true)}
          className="flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-3 overflow-x-auto overscroll-x-contain px-4 py-4 sm:scroll-px-6 sm:gap-4 sm:px-6 lg:scroll-px-12 lg:px-12"
        >
          {children}
          {expanded &&
            moreItems.map((item) => (
              <li
                key={`${item.mediaType}-${item.id}`}
                className={cn(ROW_ITEM_CLASSES, "snap-start")}
              >
                <MediaCard item={item} sizes={CARD_SIZES_ROW} />
              </li>
            ))}
        </ul>
        {showNext && (
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            className={cn(
              arrowClass,
              "right-0 bg-gradient-to-l from-background/90 to-transparent",
            )}
            aria-label={fmt(dict.home.scrollRight, { title })}
          >
            <ChevronRight className="h-8 w-8" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

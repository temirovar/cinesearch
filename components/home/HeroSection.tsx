"use client";

import { AnimatePresence, m } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Info, Pause, Play, Plus } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { Badge, RatingBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useTrailer } from "@/hooks/useTrailer";
import { useWatchlistToggle } from "@/hooks/useWatchlist";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { HeroItem } from "@/types/media";

const ROTATE_MS = 10_000;

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function usePageVisible(): boolean {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
}

function HeroActions({ item }: { item: HeroItem }) {
  const { openTrailer } = useTrailer();
  const { inWatchlist, toggle } = useWatchlistToggle(item);
  const { dict } = useI18n();
  const t = dict.home;

  // Compact on phones, full-size from `sm` up.
  const responsive = "h-10 gap-1.5 px-3 text-sm sm:h-12 sm:gap-2 sm:px-6 sm:text-base";

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
      <Button
        variant="light"
        className={responsive}
        leftIcon={<Play className="h-5 w-5 fill-current" aria-hidden="true" />}
        onClick={() =>
          openTrailer({ title: item.title, mediaType: item.mediaType, id: item.id })
        }
      >
        {t.playTrailer}
      </Button>
      <Button
        variant="secondary"
        className={responsive}
        aria-pressed={inWatchlist}
        aria-label={fmt(
          inWatchlist ? dict.card.removeFromWatchlistFor : dict.card.addToWatchlistFor,
          { title: item.title },
        )}
        leftIcon={
          inWatchlist ? (
            <Check className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Plus className="h-5 w-5" aria-hidden="true" />
          )
        }
        onClick={toggle}
      >
        <span className="sm:hidden">{inWatchlist ? t.saved : t.watchlistShort}</span>
        <span className="hidden sm:inline">
          {inWatchlist ? t.inWatchlist : t.addToWatchlist}
        </span>
      </Button>
      <ButtonLink
        href={`/${item.mediaType}/${item.id}`}
        variant="secondary"
        className={responsive}
        leftIcon={<Info className="h-5 w-5" aria-hidden="true" />}
      >
        {t.moreInfo}
        <span className="sr-only">{fmt(t.moreInfoAbout, { title: item.title })}</span>
      </ButtonLink>
    </div>
  );
}

/**
 * Featured trending titles. Rotates every 10 s; pauses while hovered or focused,
 * when the tab is hidden, when the user pauses it, or if reduced motion is preferred.
 */
export function HeroSection({ items }: { items: HeroItem[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const visible = usePageVisible();
  const { dict } = useI18n();
  const t = dict.home;

  const count = items.length;
  const paused = hovered || focused || userPaused || reducedMotion || !visible;

  useEffect(() => {
    if (paused || count < 2) return;
    // Restarts whenever the slide changes, so manual navigation resets the timer.
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % count),
      ROTATE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, count]);

  if (count === 0) return null;

  const current = items[index];
  const nextIndex = (index + 1) % count;
  const go = (target: number) => setIndex((target + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.featured}
      className="relative h-[80vh] max-h-[880px] min-h-[540px] w-full overflow-hidden bg-background sm:h-[72vh]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {items.map((item, itemIndex) => {
        // Render the active slide plus the next one (preloaded underneath).
        if (itemIndex !== index && itemIndex !== nextIndex) return null;
        const active = itemIndex === index;
        return (
          <div
            key={`${item.mediaType}-${item.id}`}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 ease-in-out",
              active ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={!active}
          >
            <TmdbImage
              path={item.backdropPath}
              kind="backdrop"
              maxSize="original"
              alt=""
              fill
              sizes="100vw"
              {...(itemIndex === 0
                ? { preload: true }
                : { loading: "lazy" as const, fetchPriority: "low" as const })}
              className="object-cover object-[center_20%]"
            />
          </div>
        );
      })}

      <div className="hero-gradient-x absolute inset-0" aria-hidden="true" />
      <div className="hero-gradient-y absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex h-full max-w-[1920px] items-end px-4 pb-40 sm:px-6 sm:pb-44 lg:items-center lg:px-12 lg:pb-16">
        <AnimatePresence mode="wait">
          <m.div
            key={`${current.mediaType}-${current.id}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-2xl"
            aria-live={paused ? "polite" : "off"}
          >
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="primary" className="tracking-wider uppercase">
                {current.mediaType === "movie" ? dict.common.movie : dict.common.tvSeries}
              </Badge>
              <span className="hidden text-xs font-semibold tracking-widest text-muted uppercase sm:inline">
                {t.trendingToday}
              </span>
            </div>
            <h2 className="text-shadow text-[32px] leading-[1.1] font-black tracking-tight text-white sm:text-[40px] lg:text-5xl">
              {current.title}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/90">
              <RatingBadge rating={current.rating} size="md" />
              {current.year && <span>{current.year}</span>}
              {current.genres.map((genre) => (
                <Badge
                  key={genre.id}
                  variant="outline"
                  href={`/genre/${current.mediaType}/${genre.id}`}
                >
                  {genre.name}
                </Badge>
              ))}
            </div>
            <p className="text-shadow mt-3 line-clamp-2 max-w-xl text-sm leading-relaxed text-white/90 sm:mt-4 sm:line-clamp-3 sm:text-base">
              {current.overview}
            </p>
            <HeroActions item={current} />
          </m.div>
        </AnimatePresence>
      </div>

      {/* Controls sit above the area where the first content row overlaps the hero. */}
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-24 z-20 mx-auto flex max-w-[1920px] items-center justify-end gap-2 px-4 sm:bottom-28 sm:px-6 lg:px-12">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/80"
            aria-label={t.previous}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center" role="group" aria-label={t.chooseFeatured}>
            {items.map((item, itemIndex) => (
              <button
                key={`${item.mediaType}-${item.id}`}
                type="button"
                onClick={() => go(itemIndex)}
                aria-label={fmt(t.showSlide, {
                  title: item.title,
                  index: itemIndex + 1,
                  count,
                })}
                aria-current={itemIndex === index ? "true" : undefined}
                className="group flex h-6 min-w-6 items-center justify-center"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-300",
                    itemIndex === index
                      ? "w-6 bg-primary"
                      : "w-3 bg-white/40 group-hover:bg-white/70",
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/80"
            aria-label={t.next}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setUserPaused((value) => !value)}
            className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/80"
            aria-label={userPaused ? t.resume : t.pause}
            aria-pressed={userPaused}
          >
            {userPaused ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </section>
  );
}

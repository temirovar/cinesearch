import type { ReactNode } from "react";

import { RatingBadge } from "@/components/ui/Badge";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { cn } from "@/lib/utils";
import type { CardMedia } from "@/types/media";

import { CardLink, MediaTypeBadge } from "./CardLabels";
import { CardQuickActions } from "./CardQuickActions";

export const CARD_SIZES_ROW =
  "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, (max-width: 1280px) 17vw, 14vw";
export const CARD_SIZES_GRID =
  "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw";

interface MediaCardProps {
  item: CardMedia;
  sizes?: string;
  /** Eagerly load the poster (above-the-fold cards only). */
  eager?: boolean;
  /** Extra controls rendered over the poster (e.g. a remove button). */
  extraAction?: ReactNode;
  className?: string;
}

/**
 * Poster card with hover overlay (title, rating, year and quick actions).
 * Works in both server and client trees; interactive parts are client islands.
 *
 * Layering: a stretched link (z-10) makes the whole card clickable; the poster
 * layer (z-20) ignores pointer events except for its buttons.
 */
export function MediaCard({
  item,
  sizes = CARD_SIZES_GRID,
  eager = false,
  extraAction,
  className,
}: MediaCardProps) {
  const href = `/${item.mediaType}/${item.id}`;
  // Only the card fields cross into client islands (keeps the RSC payload small).
  const card: CardMedia = {
    id: item.id,
    mediaType: item.mediaType,
    title: item.title,
    posterPath: item.posterPath,
    rating: item.rating,
    year: item.year,
  };

  return (
    <article className={cn("group relative", className)}>
      <CardLink
        href={href}
        title={item.title}
        year={item.year}
        mediaType={item.mediaType}
      />

      <div className="pointer-events-none relative z-20 aspect-[2/3] overflow-hidden rounded-lg bg-surface shadow-card ring-1 ring-white/5 transition-transform duration-300 ease-out group-focus-within:scale-105 group-hover:scale-105 motion-reduce:transform-none">
        <TmdbImage
          path={item.posterPath}
          kind="poster"
          maxSize="w780"
          alt={item.title}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
        />
        <MediaTypeBadge
          mediaType={item.mediaType}
          className="absolute top-2 left-2 text-[11px] tracking-wide uppercase"
        />

        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black via-black/70 to-transparent p-3 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100">
          <p className="line-clamp-2 text-sm leading-snug font-semibold text-white">
            {item.title}
          </p>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted">
            <RatingBadge rating={item.rating} />
            {item.year && <span>{item.year}</span>}
          </div>
          <CardQuickActions
            item={card}
            className="mt-3 group-focus-within:pointer-events-auto group-hover:pointer-events-auto"
          />
        </div>
        {extraAction && (
          <div className="pointer-events-auto absolute top-2 right-2">{extraAction}</div>
        )}
      </div>

      <div className="mt-2 px-0.5">
        <h3 className="truncate text-base font-medium text-white">{item.title}</h3>
        <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted">
          <span>{item.year || "—"}</span>
          <RatingBadge rating={item.rating} />
        </div>
      </div>
    </article>
  );
}

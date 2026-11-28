"use client";

import { Check, Heart, Info, Play, Plus } from "lucide-react";

import { Link } from "@/components/i18n/LocalizedLink";
import { useFavoriteToggle } from "@/hooks/useFavorites";
import { useTrailer } from "@/hooks/useTrailer";
import { useWatchlistToggle } from "@/hooks/useWatchlist";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { CardMedia } from "@/types/media";

// 28px on narrow cards, 32px once the card is wide enough (container query on the card).
const actionClass =
  "flex size-7 items-center justify-center rounded-full border border-white/50 bg-black/60 text-white transition-colors hover:border-white hover:bg-white hover:text-black @[8.5rem]:size-8";

/** Hover/focus quick actions for a poster card. Trailers are fetched only on click. */
export function CardQuickActions({
  item,
  className,
}: {
  item: CardMedia;
  className?: string;
}) {
  const { dict } = useI18n();
  const t = dict.card;
  const vars = { title: item.title };
  const { openTrailer } = useTrailer();
  const { inWatchlist, toggle: toggleWatchlist } = useWatchlistToggle(item);
  const { isFavorite, toggle: toggleFavorite } = useFavoriteToggle(item);

  return (
    <div className={cn("@container w-full", className)}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          className={cn(
            actionClass,
            "border-white bg-white text-black hover:bg-white/80",
          )}
          aria-label={fmt(t.playTrailerFor, vars)}
          title={t.playTrailer}
          onClick={() =>
            openTrailer({ title: item.title, mediaType: item.mediaType, id: item.id })
          }
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={actionClass}
          aria-pressed={inWatchlist}
          aria-label={fmt(
            inWatchlist ? t.removeFromWatchlistFor : t.addToWatchlistFor,
            vars,
          )}
          title={inWatchlist ? t.removeFromWatchlist : t.addToWatchlist}
          onClick={toggleWatchlist}
        >
          {inWatchlist ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className={actionClass}
          aria-pressed={isFavorite}
          aria-label={fmt(
            isFavorite ? t.removeFromFavoritesFor : t.addToFavoritesFor,
            vars,
          )}
          title={isFavorite ? t.removeFromFavorites : t.addToFavorites}
          onClick={toggleFavorite}
        >
          <Heart
            className={cn("h-4 w-4", isFavorite && "fill-primary text-primary")}
            aria-hidden="true"
          />
        </button>
        <Link
          href={`/${item.mediaType}/${item.id}`}
          className={actionClass}
          aria-label={fmt(t.moreInfoFor, vars)}
          title={t.moreInfo}
        >
          <Info className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

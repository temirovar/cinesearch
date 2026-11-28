"use client";

import { Bookmark, BookmarkCheck, Heart, Play, Share2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { useFavoriteToggle } from "@/hooks/useFavorites";
import { useShare } from "@/hooks/useShare";
import { useTrailer } from "@/hooks/useTrailer";
import { useWatchlistToggle } from "@/hooks/useWatchlist";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { CardMedia } from "@/types/media";

interface MediaActionsProps {
  media: CardMedia;
  /** Best trailer key resolved on the server; when absent the modal looks one up. */
  trailerKey: string | null;
  className?: string;
}

/** Watch Trailer / Watchlist / Favorites / Share buttons for detail pages. */
export function MediaActions({ media, trailerKey, className }: MediaActionsProps) {
  const { dict } = useI18n();
  const t = dict.detail;
  const { openTrailer } = useTrailer();
  const watchlist = useWatchlistToggle(media);
  const favorite = useFavoriteToggle(media);
  const share = useShare();

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Button
        size="lg"
        variant="light"
        leftIcon={<Play className="h-5 w-5 fill-current" aria-hidden="true" />}
        onClick={() =>
          openTrailer(
            trailerKey
              ? { title: media.title, videoKey: trailerKey }
              : { title: media.title, mediaType: media.mediaType, id: media.id },
          )
        }
      >
        {t.watchTrailer}
      </Button>
      <Button
        size="lg"
        variant="secondary"
        aria-pressed={watchlist.inWatchlist}
        onClick={watchlist.toggle}
        leftIcon={
          watchlist.inWatchlist ? (
            <BookmarkCheck className="h-5 w-5 text-success" aria-hidden="true" />
          ) : (
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          )
        }
      >
        {watchlist.inWatchlist ? t.inWatchlist : t.watchlist}
      </Button>
      <Button
        variant="icon"
        size="lg"
        aria-pressed={favorite.isFavorite}
        aria-label={favorite.isFavorite ? t.removeFromFavorites : t.addToFavorites}
        title={favorite.isFavorite ? t.removeFromFavorites : t.addToFavorites}
        onClick={favorite.toggle}
      >
        <Heart
          className={cn(
            "h-5 w-5 transition-colors",
            favorite.isFavorite && "fill-primary text-primary",
          )}
          aria-hidden="true"
        />
      </Button>
      <Button
        variant="icon"
        size="lg"
        aria-label={t.share}
        title={t.share}
        onClick={() =>
          void share({
            title: `${media.title}${media.year ? ` (${media.year})` : ""} | CineSearch`,
            text: fmt(t.shareText, { title: media.title }),
          })
        }
      >
        <Share2 className="h-5 w-5" aria-hidden="true" />
      </Button>
    </div>
  );
}

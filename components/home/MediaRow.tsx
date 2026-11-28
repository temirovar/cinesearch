import type { ReactNode } from "react";

import { CARD_SIZES_ROW, MediaCard } from "@/components/media/MediaCard";
import { ROW_ITEM_CLASSES } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { CardMedia } from "@/types/media";

import { ContentRow } from "./ContentRow";

/** Cards rendered up front; the rest of a row renders once the user starts browsing it. */
export const INITIAL_ROW_ITEMS = 12;

interface MediaRowProps {
  title: string;
  href?: string;
  items: readonly CardMedia[];
  action?: ReactNode;
  className?: string;
}

const toCard = ({
  id,
  mediaType,
  title,
  posterPath,
  rating,
  year,
}: CardMedia): CardMedia => ({
  id,
  mediaType,
  title,
  posterPath,
  rating,
  year,
});

/** A ContentRow of poster cards. */
export function MediaRow({ title, href, items, action, className }: MediaRowProps) {
  const initial = items.slice(0, INITIAL_ROW_ITEMS);
  const more = items.slice(INITIAL_ROW_ITEMS).map(toCard);

  return (
    <ContentRow
      title={title}
      href={href}
      moreItems={more}
      action={action}
      className={className}
    >
      {initial.map((item) => (
        <li
          key={`${item.mediaType}-${item.id}`}
          className={cn(ROW_ITEM_CLASSES, "snap-start")}
        >
          <MediaCard item={item} sizes={CARD_SIZES_ROW} />
        </li>
      ))}
    </ContentRow>
  );
}

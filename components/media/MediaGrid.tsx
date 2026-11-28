import { PersonResultCard } from "@/components/person/PersonResultCard";
import { MEDIA_GRID_CLASSES } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { CardMedia, PersonItem } from "@/types/media";

import { CARD_SIZES_GRID, MediaCard } from "./MediaCard";

interface MediaGridProps {
  items: readonly (CardMedia | PersonItem)[];
  className?: string;
  /** Number of leading cards to load eagerly (above the fold). */
  eagerCount?: number;
}

/** Responsive results grid: 2 → 3 → 4 → 5 → 6 columns. Renders people as person cards. */
export function MediaGrid({ items, className, eagerCount = 0 }: MediaGridProps) {
  return (
    <ul className={cn(MEDIA_GRID_CLASSES, className)}>
      {items.map((item, index) =>
        item.mediaType === "person" ? (
          <li key={`person-${item.id}`}>
            <PersonResultCard person={item} sizes={CARD_SIZES_GRID} />
          </li>
        ) : (
          <li key={`${item.mediaType}-${item.id}`}>
            <MediaCard item={item} eager={index < eagerCount} />
          </li>
        ),
      )}
    </ul>
  );
}

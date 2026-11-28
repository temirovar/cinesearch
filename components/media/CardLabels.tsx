"use client";

import { Link } from "@/components/i18n/LocalizedLink";
import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/providers/I18nProvider";
import type { MediaType } from "@/types/tmdb";

/** Stretched link covering a poster card, with a localized accessible name. */
export function CardLink({
  href,
  title,
  year,
  mediaType,
}: {
  href: string;
  title: string;
  year: string;
  mediaType: MediaType;
}) {
  const { dict } = useI18n();
  const type = mediaType === "movie" ? dict.common.movie : dict.common.tv;
  return (
    <Link
      href={href}
      className="absolute inset-0 z-10 rounded-lg"
      aria-label={`${title}${year ? ` (${year})` : ""}, ${type}`}
    />
  );
}

/** "Movie" / "TV" corner badge. */
export function MediaTypeBadge({
  mediaType,
  className,
}: {
  mediaType: MediaType;
  className?: string;
}) {
  const { dict } = useI18n();
  return (
    <Badge variant="solid" className={className}>
      {mediaType === "movie" ? dict.common.movie : dict.common.tv}
    </Badge>
  );
}

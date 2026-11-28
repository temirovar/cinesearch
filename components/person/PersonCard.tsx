import { Link } from "@/components/i18n/LocalizedLink";

import { TmdbImage } from "@/components/ui/TmdbImage";
import { cn } from "@/lib/utils";

interface PersonCardProps {
  id: number;
  name: string;
  profilePath: string | null;
  /** Department, character or job. */
  subtitle?: string;
  /** Secondary line, e.g. known-for titles. */
  detail?: string;
  sizes?: string;
  className?: string;
}

export function PersonCard({
  id,
  name,
  profilePath,
  subtitle,
  detail,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 15vw",
  className,
}: PersonCardProps) {
  return (
    <Link
      href={`/person/${id}`}
      className={cn("group block rounded-lg focus-visible:outline-offset-4", className)}
      aria-label={[name, subtitle].filter(Boolean).join(", ")}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface ring-1 ring-white/5 transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none">
        <TmdbImage
          path={profilePath}
          kind="profile"
          maxSize="h632"
          alt={name}
          fill
          sizes={sizes}
          className="object-cover"
        />
      </div>
      <div className="mt-2 px-0.5">
        <p className="truncate text-base font-medium text-white">{name}</p>
        {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
        {detail && <p className="mt-0.5 line-clamp-2 text-xs text-subtle">{detail}</p>}
      </div>
    </Link>
  );
}

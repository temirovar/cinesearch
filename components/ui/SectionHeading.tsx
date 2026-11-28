import { ChevronRight } from "lucide-react";

import { Link } from "@/components/i18n/LocalizedLink";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id?: string;
  title: string;
  href?: string;
  /** Localized "See All" text; required when `href` is set. */
  linkLabel?: string;
  className?: string;
  as?: "h2" | "h3";
}

export function SectionHeading({
  id,
  title,
  href,
  linkLabel,
  className,
  as: Tag = "h2",
}: SectionHeadingProps) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-4", className)}>
      <Tag id={id} className="text-xl font-bold tracking-tight text-white sm:text-2xl">
        {title}
      </Tag>
      {href && linkLabel && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-muted transition-colors hover:text-white"
        >
          {linkLabel}
          <span className="sr-only"> — {title}</span>
          <ChevronRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}

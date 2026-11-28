import { Star } from "lucide-react";
import type { ReactNode } from "react";

import { Link } from "@/components/i18n/LocalizedLink";
import { formatRating } from "@/lib/formatters";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "outline" | "primary" | "solid";

const variants: Record<BadgeVariant, string> = {
  default: "bg-white/10 text-white",
  outline: "border border-white/30 text-white",
  primary: "bg-primary text-white",
  solid: "bg-black/75 text-white backdrop-blur-sm",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  href?: string;
  className?: string;
}

export function Badge({ children, variant = "default", href, className }: BadgeProps) {
  const classes = cn(
    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs leading-5 font-medium",
    variants[variant],
    href && "transition-colors hover:bg-white/20",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return <span className={classes}>{children}</span>;
}

/** Gold star + TMDB score ("8.4"). */
/**
 * Gold star + TMDB score ("8.4"). Language-neutral so it renders in both server
 * and client trees: screen readers hear "8.4 /10".
 */
export function RatingBadge({
  rating,
  className,
  size = "sm",
}: {
  rating: number;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-semibold text-white",
        size === "sm" ? "text-xs" : "text-sm",
        className,
      )}
    >
      <Star
        className={cn(
          "fill-rating text-rating",
          size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
        )}
        aria-hidden="true"
      />
      {formatRating(rating)}
      {rating > 0 && <span className="sr-only"> /10</span>}
    </span>
  );
}

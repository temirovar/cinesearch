import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
  /** Render the title as a heading, e.g. "h1" when the empty state is the whole page. */
  as?: "p" | "h1" | "h2" | "h3";
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
  as: Title = "p",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border text-center",
        compact ? "gap-2 px-4 py-8" : "gap-3 px-6 py-14",
        className,
      )}
    >
      {Icon && (
        <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
          <Icon className="h-7 w-7 text-muted" aria-hidden="true" />
        </span>
      )}
      <Title
        className={cn("font-semibold text-white", compact ? "text-base" : "text-lg")}
      >
        {title}
      </Title>
      {description && <div className="max-w-md text-sm text-muted">{description}</div>}
      {action && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          {action}
        </div>
      )}
    </div>
  );
}

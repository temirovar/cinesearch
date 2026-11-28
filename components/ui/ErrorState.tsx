import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { RetryButton } from "./RetryButton";

interface ErrorStateProps {
  title: string;
  message: string;
  /** Custom action(s); defaults to a "Try again" button that refreshes the route. */
  action?: ReactNode;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}

export function ErrorState({
  title,
  message,
  action,
  onRetry,
  className,
  compact = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-primary/30 bg-primary/5 text-center",
        compact ? "gap-2 px-4 py-6" : "gap-3 px-6 py-12",
        className,
      )}
    >
      <TriangleAlert
        className={cn("text-primary", compact ? "h-6 w-6" : "h-9 w-9")}
        aria-hidden="true"
      />
      <p className={cn("font-semibold text-white", compact ? "text-sm" : "text-lg")}>
        {title}
      </p>
      <p className="max-w-md text-sm text-muted">{message}</p>
      <div className="mt-1">{action ?? <RetryButton onRetry={onRetry} />}</div>
    </div>
  );
}

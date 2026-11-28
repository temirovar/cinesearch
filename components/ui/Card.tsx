import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

/** Neutral surface container used for panels, sidebars and review cards. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-lg border border-border bg-surface p-4 sm:p-5", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("mb-3 text-base font-semibold text-white", className)} {...props} />
  );
}

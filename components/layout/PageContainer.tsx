import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Standard page wrapper for pages without a full-bleed hero (offsets the fixed navbar). */
export function PageContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1920px] px-4 pt-24 pb-8 sm:px-6 lg:px-12",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        {description && <div className="mt-1 text-sm text-muted">{description}</div>}
      </div>
      {actions}
    </div>
  );
}

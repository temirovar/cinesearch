import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-md bg-surface-elevated/70",
        className,
      )}
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent" />
    </div>
  );
}

export function MediaCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden="true">
      <Skeleton className="aspect-[2/3] w-full rounded-lg" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-3 w-2/5" />
    </div>
  );
}

export const MEDIA_GRID_CLASSES =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

/** Responsive grid placeholder matching <MediaGrid />. */
export function MediaGridSkeleton({
  count = 12,
  className,
  label,
}: {
  count?: number;
  className?: string;
  /** Localized accessible name (e.g. "Loading results"). */
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn(MEDIA_GRID_CLASSES, className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <MediaCardSkeleton key={index} />
      ))}
    </div>
  );
}

export const ROW_ITEM_CLASSES =
  "w-[calc((100%-0.75rem)/2)] shrink-0 sm:w-[calc((100%-3rem)/4)] lg:w-[calc((100%-5rem)/6)] xl:w-[calc((100%-6rem)/7)] 2xl:w-[calc((100%-7rem)/8)]";

/** Horizontal content row placeholder. */
export function RowSkeleton({ title = true }: { title?: boolean }) {
  return (
    <section role="status" aria-busy="true" className="px-4 sm:px-6 lg:px-12">
      {title && <Skeleton className="mb-3 h-7 w-48" />}
      <div className="flex gap-3 overflow-hidden sm:gap-4">
        {Array.from({ length: 8 }, (_, index) => (
          <MediaCardSkeleton key={index} className={ROW_ITEM_CLASSES} />
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="relative h-[80vh] min-h-[540px] w-full bg-surface sm:h-[72vh]"
    >
      <div className="absolute inset-x-0 bottom-0 space-y-4 px-4 pb-20 sm:px-6 lg:px-12">
        <Skeleton className="h-10 w-3/4 max-w-xl" />
        <Skeleton className="h-4 w-1/2 max-w-md" />
        <Skeleton className="h-16 w-full max-w-2xl" />
        <div className="flex gap-3">
          <Skeleton className="h-12 w-36" />
          <Skeleton className="h-12 w-36" />
        </div>
      </div>
    </div>
  );
}

/** Movie / TV / person detail page placeholder. */
export function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <div className="relative h-[60vh] min-h-[440px] w-full bg-surface">
        <div className="absolute inset-x-0 bottom-0 flex gap-6 px-4 pb-10 sm:px-6 lg:px-12">
          <Skeleton className="hidden aspect-[2/3] w-48 rounded-lg md:block lg:w-60" />
          <div className="flex-1 space-y-4 self-end">
            <Skeleton className="h-10 w-2/3 max-w-lg" />
            <Skeleton className="h-4 w-1/3 max-w-xs" />
            <Skeleton className="h-20 w-full max-w-2xl" />
            <div className="flex gap-3">
              <Skeleton className="h-11 w-36" />
              <Skeleton className="h-11 w-11 rounded-full" />
              <Skeleton className="h-11 w-11 rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-8 grid max-w-[1600px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-12">
        <div className="min-w-0 space-y-4">
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-9 w-24" />
            ))}
          </div>
          <Skeleton className="h-40 w-full" />
          <MediaGridSkeleton count={5} />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
}

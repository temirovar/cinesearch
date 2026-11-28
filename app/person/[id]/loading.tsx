import { RowSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div
      className="mx-auto max-w-[1600px] px-4 pt-24 pb-8 sm:px-6 lg:px-12"
      role="status"
      aria-busy="true"
    >
      <div className="grid gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[300px_1fr]">
        <Skeleton className="mx-auto aspect-[2/3] w-48 rounded-xl sm:w-56 md:w-full" />
        <div className="space-y-4">
          <Skeleton className="h-12 w-2/3 max-w-md" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-6 h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
      <div className="-mx-4 mt-12 sm:-mx-6 lg:-mx-12">
        <RowSkeleton />
      </div>
    </div>
  );
}

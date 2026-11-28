import { MediaGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-[1920px] px-4 pt-24 pb-8 sm:px-6 lg:px-12"
      role="status"
      aria-busy="true"
    >
      <Skeleton className="mb-2 h-4 w-16" />
      <Skeleton className="mb-8 h-12 w-72" />
      <div className="mb-6 flex gap-3">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-48" />
      </div>
      <MediaGridSkeleton count={18} />
    </div>
  );
}

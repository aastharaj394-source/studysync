import { Skeleton } from "@/components/ui/skeleton";

export function DashboardLoadingFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <Skeleton className="h-14 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
      <div className="grid gap-6 xl:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl xl:col-span-7" />
        <Skeleton className="h-80 rounded-2xl xl:col-span-5" />
      </div>
    </div>
  );
}

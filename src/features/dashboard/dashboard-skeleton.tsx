import { Skeleton } from "@/components/ui/skeleton";

export function DashboardLoadingFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-56 rounded-full" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-36 rounded-xl" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-40 rounded-2xl lg:col-span-5" />
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl xl:col-span-7" />
        <Skeleton className="h-80 rounded-2xl xl:col-span-5" />
      </div>
    </div>
  );
}

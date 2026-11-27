import { Skeleton } from "@/components/ui/skeleton";

/** Matches the home page's services grid + banner while data loads. */
export function HomeSkeleton() {
  return (
    <div className="px-4 pt-4 space-y-4">
      <Skeleton className="h-24 w-full rounded-app" />
      <div className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/** Matches the schedule page's day-card layout. */
export function ScheduleSkeleton() {
  return (
    <div className="px-4 pt-4 space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-app border border-gray-100 p-4 space-y-3">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

/** Matches a flat list of rows (grades, payments, notifications). */
export function ListRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="px-4 pt-4 space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-2xl" />
      ))}
    </div>
  );
}

/** Matches the admin table layout. */
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-10 w-full rounded-lg" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

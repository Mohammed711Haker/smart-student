import { TableSkeleton } from "@/components/shared/skeletons";
export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />
        ))}
      </div>
      <TableSkeleton rows={6} />
    </div>
  );
}

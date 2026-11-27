"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function AdminSegmentError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-10">
      <ErrorState onRetry={reset} />
    </div>
  );
}

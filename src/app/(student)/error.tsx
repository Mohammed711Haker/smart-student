"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function StudentSegmentError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <ErrorState onRetry={reset} />
    </div>
  );
}

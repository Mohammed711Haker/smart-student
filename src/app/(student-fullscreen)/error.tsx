"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function StudentFullscreenError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-green-900 flex items-center justify-center">
      <ErrorState onRetry={reset} />
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function hrefForPage(targetPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(targetPage));
    return `${pathname}?${params.toString()}`;
  }

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <Link
        href={hrefForPage(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center",
          page === 1 ? "opacity-40 pointer-events-none" : "hover:bg-gray-50"
        )}
      >
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </Link>
      <span className="text-sm text-gray-600 font-medium px-2">
        صفحة {page} من {totalPages}
      </span>
      <Link
        href={hrefForPage(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          "w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center",
          page === totalPages ? "opacity-40 pointer-events-none" : "hover:bg-gray-50"
        )}
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

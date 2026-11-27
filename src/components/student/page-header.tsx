"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  title: string;
  action?: React.ReactNode;
  backHref?: string;
}

/**
 * Inner-page header matching the prototype: green background, back
 * button on the right (RTL leading edge), centered title, optional
 * trailing action slot (e.g. the download icon on the Schedule page).
 */
export function PageHeader({ title, action, backHref }: PageHeaderProps) {
  const router = useRouter();

  return (
    <header className="bg-green-800 px-4 pt-3.5 pb-4 flex items-center gap-3 flex-shrink-0">
      <button
        type="button"
        onClick={() => (backHref ? router.push(backHref) : router.back())}
        className="w-[34px] h-[34px] rounded-full bg-white/10 flex items-center justify-center"
        aria-label="رجوع"
      >
        <ChevronRight className="w-[18px] h-[18px] text-white" aria-hidden="true" />
      </button>
      <h1 className="flex-1 text-center text-white text-base font-bold">{title}</h1>
      <div className="w-[34px] flex items-center justify-center">{action}</div>
    </header>
  );
}

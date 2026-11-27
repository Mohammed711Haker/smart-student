"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Bell, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { href: "/home", label: "الرئيسية", icon: Home },
  { href: "/activities", label: "الأنشطة", icon: CalendarDays },
  { href: "/notifications", label: "الإشعارات", icon: Bell },
  { href: "/profile", label: "حسابي", icon: User },
] as const;

interface BottomNavProps {
  unreadNotificationCount?: number;
}

/**
 * The four-tab bottom navigation for student pages, matching the
 * approved prototype exactly: Home, Activities, Notifications,
 * Profile. Implemented once here and reused by every student layout
 * instead of being duplicated per page.
 */
export function BottomNav({ unreadNotificationCount = 0 }: BottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 flex pb-4 pt-2 z-10"
      aria-label="التنقل الرئيسي"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center gap-0.5 px-1"
            aria-current={isActive ? "page" : undefined}
          >
            <span className="relative">
              <Icon
                className={cn("w-[22px] h-[22px]", isActive ? "text-green-600" : "text-gray-400")}
                strokeWidth={2}
                aria-hidden="true"
              />
              {href === "/notifications" && unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
                </span>
              )}
            </span>
            <span
              className={cn(
                "text-[10px] font-medium",
                isActive ? "text-green-600" : "text-gray-400"
              )}
            >
              {label}
            </span>
            {isActive && <span className="w-1 h-1 rounded-full bg-green-500 mt-0.5" />}
          </Link>
        );
      })}
    </nav>
  );
}

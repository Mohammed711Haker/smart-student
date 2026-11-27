"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Building2,
  Network,
  BookOpen,
  GraduationCap,
  CalendarDays,
  ClipboardCheck,
  LineChart,
  UserCheck,
  Wallet,
  Megaphone,
  CalendarRange,
  Bell,
  Settings,
  ScrollText,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { AppRole } from "@/types/database.types";

const NAV_ITEMS = [
  { href: "/admin", label: "لوحة المعلومات", icon: LayoutDashboard },
  { href: "/admin/students", label: "الطلاب", icon: Users },
  { href: "/admin/faculties", label: "الكليات", icon: Building2 },
  { href: "/admin/departments", label: "الأقسام", icon: Network },
  { href: "/admin/courses", label: "المقررات", icon: BookOpen },
  { href: "/admin/instructors", label: "المدرسون", icon: GraduationCap },
  { href: "/admin/schedules", label: "الجداول الدراسية", icon: CalendarDays },
  { href: "/admin/exams", label: "الاختبارات", icon: ClipboardCheck },
  { href: "/admin/grades", label: "الدرجات", icon: LineChart },
  { href: "/admin/attendance", label: "الحضور", icon: UserCheck },
  { href: "/admin/payments", label: "الرسوم", icon: Wallet },
  { href: "/admin/announcements", label: "الإعلانات", icon: Megaphone },
  { href: "/admin/activities", label: "الأنشطة", icon: CalendarRange },
  { href: "/admin/notifications", label: "الإشعارات", icon: Bell },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings, adminOnly: true },
  { href: "/admin/logs", label: "السجلات", icon: ScrollText, adminOnly: true },
] as const;

export function AdminMobileNav({ role }: { role: AppRole }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <header className="bg-green-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <span className="text-sm font-bold">الطالب الذكي — لوحة التحكم</span>
        <button type="button" onClick={() => setOpen(true)} aria-label="فتح القائمة">
          <Menu className="w-6 h-6" aria-hidden="true" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-30 bg-black/40" onClick={() => setOpen(false)}>
          <div
            className="absolute top-0 right-0 h-full w-72 bg-green-900 text-white p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-3">
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق القائمة">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.filter((item) => !("adminOnly" in item) || role === "admin").map(
                ({ href, label, icon: Icon }) => {
                  const isActive = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                        isActive ? "bg-white/10 text-white" : "text-white/60"
                      )}
                    >
                      <Icon className="w-[18px] h-[18px] flex-shrink-0" aria-hidden="true" />
                      {label}
                    </Link>
                  );
                }
              )}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}

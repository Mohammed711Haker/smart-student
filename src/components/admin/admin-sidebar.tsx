"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  /** student_affairs cannot reach these — admin only, per the spec. */
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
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
];

interface AdminSidebarProps {
  role: AppRole;
  universityName: string;
}

export function AdminSidebar({ role, universityName }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-green-900 text-white h-screen sticky top-0 flex-shrink-0">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gold flex items-center justify-center text-green-950 font-extrabold text-sm flex-shrink-0">
            {universityName.trim().charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold truncate">الطالب الذكي</div>
            <div className="text-[11px] text-white/50 truncate">{universityName}</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.filter((item) => !item.adminOnly || role === "admin").map(
          ({ href, label, icon: Icon }) => {
            const isActive = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </Link>
            );
          }
        )}
      </nav>

      <div className="px-5 py-4 border-t border-white/10 text-[11px] text-white/40">
        {role === "admin" ? "مدير النظام" : "شؤون الطلاب"}
      </div>
    </aside>
  );
}

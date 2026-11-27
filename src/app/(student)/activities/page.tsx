import { Suspense } from "react";
import { CalendarRange, Trophy, Users, Wrench } from "lucide-react";
import { getPublishedActivities } from "@/lib/services/activity.service";
import { requireStudentProfile } from "@/lib/auth/require-student-profile";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { formatDateAr } from "@/lib/utils/format";
import type { Activity } from "@/types";

export const metadata = { title: "الأنشطة والفعاليات | الطالب الذكي" };

const CATEGORY_META: Record<
  Activity["category"],
  { label: string; icon: typeof Trophy; gradient: string }
> = {
  competition: { label: "مسابقة", icon: Trophy, gradient: "from-amber-500 to-orange-500" },
  seminar: { label: "ندوة", icon: Users, gradient: "from-blue-700 to-blue-500" },
  workshop: { label: "ورشة عمل", icon: Wrench, gradient: "from-purple-700 to-purple-500" },
  event: { label: "فعالية", icon: CalendarRange, gradient: "from-green-600 to-green-400" },
};

export default function ActivitiesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="الأنشطة والفعاليات" backHref="/home" />
      <Suspense fallback={<ListRowsSkeleton rows={3} />}>
        <ActivitiesContent />
      </Suspense>
    </div>
  );
}

async function ActivitiesContent() {
  const profile = await requireStudentProfile();
  const activities = await getPublishedActivities(profile.university_id);

  if (activities.length === 0) {
    return (
      <EmptyState
        icon={CalendarRange}
        title="لا توجد أنشطة قادمة حاليًا"
        description="تابع هذه الصفحة لمعرفة آخر الفعاليات والمسابقات والورش الجامعية."
      />
    );
  }

  return (
    <div className="flex-1 pt-3.5 pb-5">
      {activities.map((activity) => {
        const meta = CATEGORY_META[activity.category];
        const Icon = meta.icon;
        return (
          <div
            key={activity.id}
            className="mx-3.5 mb-3 bg-white rounded-app border border-gray-200 shadow-soft overflow-hidden"
          >
            <div className={`h-28 bg-gradient-to-br ${meta.gradient} flex items-center justify-center`}>
              <Icon className="w-9 h-9 text-white/70" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="px-3.5 py-3">
              <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                {meta.label}
              </span>
              <div className="text-sm font-bold text-gray-800 mb-1">{activity.title}</div>
              <div className="text-[11px] text-gray-400 flex items-center gap-1">
                <CalendarRange className="w-3 h-3" aria-hidden="true" />
                {formatDateAr(activity.start_date)}
                {activity.end_date && ` — ${formatDateAr(activity.end_date)}`}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

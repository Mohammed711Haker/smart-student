import { Suspense } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getCurrentSemester, getSemesters, getFaculties, getDepartments, getAcademicLevels, getCourses, getInstructors, getClassrooms } from "@/lib/services/reference.service";
import { getScheduleForScope } from "@/lib/services/schedule.service";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { dayNameAr, formatTimeAr } from "@/lib/utils/format";
import { ScheduleActions } from "@/components/admin/schedule-actions";
import type { DayOfWeek } from "@/types/database.types";
import type { ScheduleWithDetails } from "@/types";

export const metadata = { title: "الجداول الدراسية | لوحة التحكم" };

const DAY_ORDER: DayOfWeek[] = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];

export default async function AdminSchedulesPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const currentSemester = await getCurrentSemester(actor.universityId);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">الجداول الدراسية</h1>
          <p className="text-sm text-gray-500 mt-0.5">{currentSemester?.name ?? "لا يوجد فصل نشط"}</p>
        </div>
        <Suspense fallback={null}>
          <ScheduleAddButton universityId={actor.universityId} />
        </Suspense>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        {currentSemester
          ? <ScheduleTable semesterId={currentSemester.id} universityId={actor.universityId} />
          : <EmptyState title="لا يوجد فصل دراسي نشط حالياً" description="أنشئ فصلاً دراسياً وفعّله أولاً." />}
      </Suspense>
    </div>
  );
}

async function ScheduleAddButton({ universityId }: { universityId: string }) {
  return (
    <Button asChild>
      <Link href="/admin/schedules/new"><Plus className="w-4 h-4" /> إضافة جلسة</Link>
    </Button>
  );
}

async function ScheduleTable({ semesterId, universityId }: { semesterId: string; universityId: string }) {
  const schedules = await getScheduleForScope({ semesterId });

  if (schedules.length === 0) {
    return <EmptyState title="لا توجد جلسات مجدولة لهذا الفصل" />;
  }

  const byDay = new Map<DayOfWeek, ScheduleWithDetails[]>();
  for (const s of schedules) {
    const list = byDay.get(s.day_of_week) ?? [];
    list.push(s);
    byDay.set(s.day_of_week, list);
  }

  return (
    <div className="space-y-4">
      {DAY_ORDER.filter((d) => byDay.has(d)).map((day) => (
        <Card key={day} className="overflow-hidden p-0">
          <div className="px-4 py-2.5 bg-green-800 text-white text-sm font-bold">{dayNameAr(day)}</div>
          <div className="divide-y divide-gray-100">
            {byDay.get(day)!.map((s) => (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-800">{s.course.name}</div>
                  <div className="text-xs text-gray-400">
                    {formatTimeAr(s.start_time)} - {formatTimeAr(s.end_time)}
                    {s.instructor && ` • ${s.instructor.full_name}`}
                    {s.classroom && ` • ${s.classroom.building}-${s.classroom.room_number}`}
                  </div>
                </div>
                <ScheduleActions scheduleId={s.id} />
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

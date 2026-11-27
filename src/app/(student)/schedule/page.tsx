import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Download, CalendarX } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getCurrentSemester } from "@/lib/services/reference.service";
import { getStudentSchedule } from "@/lib/services/schedule.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ScheduleSkeleton } from "@/components/shared/skeletons";
import { dayNameAr, formatTimeAr } from "@/lib/utils/format";
import type { ScheduleWithDetails } from "@/types";
import type { DayOfWeek } from "@/types/database.types";

export const metadata = { title: "الجدول الدراسي | الطالب الذكي" };

const DAY_ORDER: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export default function SchedulePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="الجدول الدراسي"
        action={
          <button type="button" aria-label="تنزيل الجدول">
            <Download className="w-[18px] h-[18px] text-white" aria-hidden="true" />
          </button>
        }
      />
      <Suspense fallback={<ScheduleSkeleton />}>
        <ScheduleContent />
      </Suspense>
    </div>
  );
}

async function ScheduleContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const currentSemester = await getCurrentSemester(profile.university_id);
  if (!currentSemester) {
    return (
      <EmptyState
        icon={CalendarX}
        title="لا يوجد فصل دراسي نشط حاليًا"
        description="سيظهر جدولك الدراسي عند بدء الفصل الدراسي القادم."
      />
    );
  }

  const schedule = await getStudentSchedule(currentSemester.id);

  if (schedule.length === 0) {
    return (
      <EmptyState
        icon={CalendarX}
        title="لم يتم نشر الجدول الدراسي بعد"
        description="سيتم إشعارك فور نشر جدولك الدراسي لهذا الفصل."
      />
    );
  }

  const byDay = new Map<DayOfWeek, ScheduleWithDetails[]>();
  for (const session of schedule) {
    const list = byDay.get(session.day_of_week) ?? [];
    list.push(session);
    byDay.set(session.day_of_week, list);
  }

  const today = getTodayDayOfWeek();

  return (
    <div className="flex-1 pb-5">
      <div className="mx-3.5 mt-3.5 mb-3 bg-white rounded-2xl border border-gray-200 px-3.5 py-2.5 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-green-800">{currentSemester.name}</span>
      </div>

      {DAY_ORDER.filter((day) => byDay.has(day)).map((day) => (
        <div
          key={day}
          className="mx-3.5 mb-3 bg-white rounded-app border border-gray-200 shadow-soft overflow-hidden"
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="bg-green-700 text-white text-xs font-bold px-4 py-1.5 rounded-full">
              {dayNameAr(day)}
            </span>
            {day === today && (
              <span className="bg-green-100 text-green-700 text-[11px] font-bold px-3 py-1 rounded-full">
                اليوم
              </span>
            )}
          </div>
          {byDay.get(day)!.map((session) => (
            <div key={session.id} className="px-4 py-3 border-t border-gray-100">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-semibold text-green-600">
                  {sessionTypeLabel(session.session_type)} • {session.course.credit_hours} ساعات
                </span>
                <span className="text-[11px] text-gray-400 font-medium">
                  {formatTimeAr(session.start_time)} - {formatTimeAr(session.end_time)}
                </span>
              </div>
              <div className="text-[13px] font-bold text-gray-800 my-1">{session.course.name}</div>
              <div className="flex flex-col gap-0.5">
                {session.instructor && (
                  <div className="text-[11px] text-gray-500">المحاضر: {session.instructor.full_name}</div>
                )}
                {session.classroom && (
                  <div className="text-[11px] text-gray-500">
                    القاعة: {session.classroom.building}-{session.classroom.room_number}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function sessionTypeLabel(type: ScheduleWithDetails["session_type"]) {
  if (type === "lecture") return "محاضرة";
  if (type === "lab") return "معمل";
  return "تمرين";
}

function getTodayDayOfWeek(): DayOfWeek {
  const map: DayOfWeek[] = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  return map[new Date().getDay()];
}

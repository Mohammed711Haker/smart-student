import { redirect } from "next/navigation";
import { Suspense } from "react";
import { UserX } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getStudentAttendanceSummaryWithCourses } from "@/lib/services/attendance.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";

export const metadata = { title: "سجل الحضور | الطالب الذكي" };

const MIN_REQUIRED_PERCENTAGE = 75;

export default function AttendancePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="سجل الحضور" />
      <Suspense fallback={<ListRowsSkeleton rows={4} />}>
        <AttendanceContent />
      </Suspense>
    </div>
  );
}

async function AttendanceContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const summary = await getStudentAttendanceSummaryWithCourses(profile.id);

  if (summary.length === 0) {
    return (
      <EmptyState
        icon={UserX}
        title="لا توجد سجلات حضور بعد"
        description="ستظهر هنا نسب حضورك بمجرد بدء تسجيل الحضور لهذا الفصل."
      />
    );
  }

  const totalAttended = summary.reduce((sum, s) => sum + s.attended_sessions, 0);
  const totalSessions = summary.reduce((sum, s) => sum + s.total_sessions, 0);
  const overallPercentage = totalSessions > 0 ? Math.round((totalAttended / totalSessions) * 1000) / 10 : 0;

  return (
    <div className="flex-1 pb-5">
      <div className="mx-3.5 mt-3.5 bg-green-800 rounded-app p-4 text-white">
        <div className="text-xs opacity-70 mb-1">نسبة الحضور الإجمالية</div>
        <div className="text-4xl font-extrabold text-gold">{overallPercentage}%</div>
        <div className="mt-2.5 bg-white/15 rounded-full h-1.5">
          <div
            className="bg-gold h-1.5 rounded-full"
            style={{ width: `${Math.min(100, overallPercentage)}%` }}
          />
        </div>
        <div className="text-[11px] opacity-70 mt-1.5">
          الحد الأدنى المطلوب: {MIN_REQUIRED_PERCENTAGE}%
        </div>
      </div>

      <div className="mx-3.5 mt-3.5 bg-white rounded-app border border-gray-200 overflow-hidden">
        <div className="px-3.5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-600">
          تفاصيل الحضور لكل مادة
        </div>
        {summary.map((row) => {
          const pct = row.attendance_percentage ?? 0;
          const isLow = pct < MIN_REQUIRED_PERCENTAGE;
          const barColor = isLow ? "bg-amber-600" : "bg-emerald-600";
          const textColor = isLow ? "text-amber-600" : "text-emerald-600";

          return (
            <div key={row.course_id} className="px-3.5 py-3 border-b border-gray-100 last:border-b-0">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[13px] font-semibold text-gray-800">{row.course.name}</span>
                <span className={`text-[13px] font-bold ${textColor}`}>{pct}%</span>
              </div>
              <div className="bg-gray-100 rounded-full h-[5px]">
                <div
                  className={`${barColor} h-[5px] rounded-full`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
              <div className="text-[10px] text-gray-400 mt-1">
                {row.attended_sessions}/{row.total_sessions} محاضرة
                {isLow && " ⚠️"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

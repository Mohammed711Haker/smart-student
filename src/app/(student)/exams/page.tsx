import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClipboardX } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getCurrentSemester } from "@/lib/services/reference.service";
import { getStudentExams } from "@/lib/services/exam.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { formatDateAr, formatTimeAr } from "@/lib/utils/format";

export const metadata = { title: "جدول الاختبارات | الطالب الذكي" };

export default function ExamsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="جدول الاختبارات" />
      <Suspense fallback={<ListRowsSkeleton rows={4} />}>
        <ExamsContent />
      </Suspense>
    </div>
  );
}

async function ExamsContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const currentSemester = await getCurrentSemester(profile.university_id);
  if (!currentSemester) {
    return <EmptyState icon={ClipboardX} title="لا يوجد فصل دراسي نشط حاليًا" />;
  }

  const exams = await getStudentExams(currentSemester.id);

  if (exams.length === 0) {
    return (
      <EmptyState
        icon={ClipboardX}
        title="لا توجد اختبارات مجدولة بعد"
        description="سيتم نشر جدول الاختبارات هنا فور اعتماده من شؤون الطلاب."
      />
    );
  }

  return (
    <div className="flex-1 pb-5">
      <div className="mx-3.5 mt-3.5 mb-3 bg-green-50 rounded-2xl px-3.5 py-3 border border-green-100">
        <div className="text-xs font-bold text-green-700">📅 {currentSemester.name}</div>
        <div className="text-[11px] text-green-600 mt-0.5">جدول الاختبارات النهائية</div>
      </div>

      <div className="mx-3.5 bg-white rounded-app border border-gray-200 shadow-soft overflow-hidden">
        {exams.map((exam) => (
          <div key={exam.id} className="px-3.5 py-3 border-b border-gray-100 last:border-b-0">
            <div className="flex justify-between items-center">
              <CountdownBadge examDate={exam.exam_date} />
              <span className="text-[11px] text-gray-400">{formatDateAr(exam.exam_date)}</span>
            </div>
            <div className="text-sm font-bold text-gray-800 my-1.5">{exam.course.name}</div>
            <div className="flex gap-3">
              <span className="text-[11px] text-gray-500">
                ⏰ {formatTimeAr(exam.start_time)} - {formatTimeAr(exam.end_time)}
              </span>
              {exam.classroom && (
                <span className="text-[11px] text-gray-500">
                  📍 قاعة {exam.classroom.building}-{exam.classroom.room_number}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CountdownBadge({ examDate }: { examDate: string }) {
  const days = Math.ceil(
    (new Date(examDate).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86_400_000
  );

  let label: string;
  let className: string;

  if (days < 0) {
    label = "انتهى";
    className = "bg-gray-100 text-gray-500";
  } else if (days === 0) {
    label = "اليوم";
    className = "bg-red-100 text-red-800";
  } else if (days <= 2) {
    label = `بعد ${days === 1 ? "يوم" : "يومين"}`;
    className = "bg-red-100 text-red-800";
  } else if (days <= 7) {
    label = `بعد ${days} أيام`;
    className = "bg-amber-100 text-amber-900";
  } else {
    label = `بعد ${days} يوم`;
    className = "bg-emerald-100 text-emerald-800";
  }

  return <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${className}`}>{label}</span>;
}

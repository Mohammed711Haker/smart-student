import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GraduationCap } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getStudentGrades } from "@/lib/services/grade.service";
import { getCurrentSemester } from "@/lib/services/reference.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { formatGpa } from "@/lib/utils/format";

export const metadata = { title: "النتائج الأكاديمية | الطالب الذكي" };

export default function GradesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="النتائج الأكاديمية" />
      <Suspense fallback={<ListRowsSkeleton rows={6} />}>
        <GradesContent />
      </Suspense>
    </div>
  );
}

async function GradesContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const currentSemester = await getCurrentSemester(profile.university_id);
  const grades = await getStudentGrades(profile.id, currentSemester?.id);
  const publishedGrades = grades.filter((g) => g.is_published);

  if (publishedGrades.length === 0) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="لا توجد نتائج منشورة بعد"
        description="ستظهر هنا نتائجك فور اعتمادها ونشرها من قبل شؤون الطلاب."
      />
    );
  }

  const totalCredits = publishedGrades.reduce((sum, g) => sum + g.course.credit_hours, 0);

  return (
    <div className="flex-1 pb-5">
      <div className="mx-3.5 mt-3.5 bg-green-800 rounded-app p-4 text-white">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-4xl font-extrabold text-gold leading-none">
              {formatGpa(profile.gpa)}
            </div>
            <div className="text-xs opacity-70 mt-1">المعدل التراكمي (GPA)</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 mt-3.5">
          <div className="bg-white/10 rounded-xl px-2.5 py-2">
            <div className="text-[10px] opacity-70">الساعات المكتسبة</div>
            <div className="text-[15px] font-bold">{profile.total_credits_earned}</div>
          </div>
          <div className="bg-white/10 rounded-xl px-2.5 py-2">
            <div className="text-[10px] opacity-70">ساعات هذا الفصل</div>
            <div className="text-[15px] font-bold">{totalCredits}</div>
          </div>
        </div>
      </div>

      <h2 className="px-4 pt-4 pb-2.5 text-[15px] font-bold text-green-800">
        {currentSemester?.name ?? "نتائج الفصل الحالي"}
      </h2>

      <div className="mx-3.5 bg-white rounded-app border border-gray-200 overflow-hidden">
        {publishedGrades.map((grade, idx) => (
          <div
            key={grade.id}
            className="flex items-center gap-2.5 px-3.5 py-3 border-b border-gray-100 last:border-b-0"
          >
            <div className="w-5 h-5 rounded-md bg-green-50 flex items-center justify-center text-[10px] font-bold text-green-700 flex-shrink-0">
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-gray-800 truncate">
                {grade.course.name}
              </div>
              <div className="text-[10px] text-gray-400">{grade.course.credit_hours} ساعات</div>
            </div>
            <GradeBadge letter={grade.letter_grade} />
          </div>
        ))}
      </div>
    </div>
  );
}

function GradeBadge({ letter }: { letter: string | null }) {
  if (!letter) return null;
  const colorClass = letter.startsWith("A")
    ? "bg-emerald-100 text-emerald-800"
    : letter.startsWith("B")
      ? "bg-blue-100 text-blue-800"
      : letter.startsWith("C")
        ? "bg-amber-100 text-amber-900"
        : "bg-red-100 text-red-800";

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${colorClass}`}>{letter}</span>
  );
}

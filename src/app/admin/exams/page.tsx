import { Suspense } from "react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getCurrentSemester } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getExamsForSemester } from "@/lib/services/exam.service";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { ExamActionsBar } from "@/components/admin/exam-actions-bar";
import { formatDateAr, formatTimeAr } from "@/lib/utils/format";
import { ClipboardX } from "lucide-react";

export const metadata = { title: "الاختبارات | لوحة التحكم" };

const EXAM_TYPE_LABELS: Record<string, string> = {
  midterm: "نصفي", final: "نهائي", quiz: "اختبار قصير", practical: "عملي",
};

export default async function AdminExamsPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const supabase = await createSupabaseServerClient();
  const [currentSemester, { data: courses }] = await Promise.all([
    getCurrentSemester(actor.universityId),
    supabase.from("courses").select("id,name,code").eq("university_id", actor.universityId).eq("is_active", true).order("code"),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">الاختبارات</h1>
          <p className="text-sm text-gray-500 mt-0.5">{currentSemester?.name ?? "لا يوجد فصل نشط"}</p>
        </div>
        {currentSemester && (
          <ExamActionsBar universityId={actor.universityId} semesterId={currentSemester.id} courses={courses ?? []} />
        )}
      </div>
      <Suspense fallback={<TableSkeleton />}>
        {currentSemester
          ? <ExamsTable semesterId={currentSemester.id} />
          : <EmptyState icon={ClipboardX} title="لا يوجد فصل دراسي نشط" />}
      </Suspense>
    </div>
  );
}

async function ExamsTable({ semesterId }: { semesterId: string }) {
  const exams = await getExamsForSemester(semesterId);

  if (exams.length === 0) {
    return <EmptyState icon={ClipboardX} title="لا توجد اختبارات مجدولة لهذا الفصل" />;
  }

  return (
    <Card className="overflow-hidden p-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>المقرر</TableHead>
            <TableHead>النوع</TableHead>
            <TableHead>التاريخ</TableHead>
            <TableHead>الوقت</TableHead>
            <TableHead>القاعة</TableHead>
            <TableHead>الدرجة القصوى</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {exams.map((exam) => (
            <TableRow key={exam.id}>
              <TableCell><span className="font-semibold">{exam.course.name}</span></TableCell>
              <TableCell>{EXAM_TYPE_LABELS[exam.exam_type] ?? exam.exam_type}</TableCell>
              <TableCell>{formatDateAr(exam.exam_date)}</TableCell>
              <TableCell className="text-xs">{formatTimeAr(exam.start_time)} - {formatTimeAr(exam.end_time)}</TableCell>
              <TableCell>{exam.classroom ? `${exam.classroom.building}-${exam.classroom.room_number}` : "—"}</TableCell>
              <TableCell>{exam.max_score}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

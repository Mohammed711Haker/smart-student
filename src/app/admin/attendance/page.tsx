import { Suspense } from "react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getCurrentSemester } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Badge } from "@/components/ui/badge";
import { UserCheck } from "lucide-react";

export const metadata = { title: "الحضور | لوحة التحكم" };

const STATUS_META: Record<string, { label: string; variant: "success" | "danger" | "warning" | "neutral" }> = {
  present: { label: "حاضر", variant: "success" },
  absent: { label: "غائب", variant: "danger" },
  late: { label: "متأخر", variant: "warning" },
  excused: { label: "مؤجل", variant: "neutral" },
};

export default async function AdminAttendancePage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const currentSemester = await getCurrentSemester(actor.universityId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">سجلات الحضور</h1>
        <p className="text-sm text-gray-500 mt-0.5">{currentSemester?.name ?? "لا يوجد فصل نشط"}</p>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        {currentSemester
          ? <AttendanceTable semesterId={currentSemester.id} universityId={actor.universityId} />
          : <EmptyState icon={UserCheck} title="لا يوجد فصل دراسي نشط" />}
      </Suspense>
    </div>
  );
}

async function AttendanceTable({ semesterId, universityId }: { semesterId: string; universityId: string }) {
  const supabase = await createSupabaseServerClient();

  const { data: records } = await supabase
    .from("attendance")
    .select(`
      *,
      student:students(id, full_name, student_number),
      course:courses(id, name, code)
    `)
    .eq("semester_id", semesterId)
    .order("session_date", { ascending: false })
    .limit(100);

  if (!records || records.length === 0) {
    return <EmptyState icon={UserCheck} title="لا توجد سجلات حضور لهذا الفصل" description="سجلات الحضور ستظهر هنا بعد بدء تسجيل الحضور من قبل المدرسين." />;
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 text-xs text-gray-500 font-medium">
        آخر 100 سجل • يُعرض من الأحدث إلى الأقدم
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>الطالب</TableHead>
            <TableHead>رقم القيد</TableHead>
            <TableHead>المقرر</TableHead>
            <TableHead>التاريخ</TableHead>
            <TableHead>الحالة</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((r) => {
            const meta = STATUS_META[r.status] ?? { label: r.status, variant: "neutral" as const };
            return (
              <TableRow key={r.id}>
                <TableCell>
                  <span className="font-semibold">
                    {(r.student as { full_name: string } | null)?.full_name ?? "—"}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {(r.student as { student_number: string } | null)?.student_number ?? "—"}
                </TableCell>
                <TableCell>
                  {(r.course as { name: string; code: string } | null)?.name ?? "—"}
                </TableCell>
                <TableCell>{r.session_date}</TableCell>
                <TableCell>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}

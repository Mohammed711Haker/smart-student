import { Suspense } from "react";
import Link from "next/link";
import { Plus, Users, Pencil } from "lucide-react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { searchStudents } from "@/lib/services/student.service";
import { getFaculties, getDepartments, getAcademicLevels } from "@/lib/services/reference.service";
import { studentSearchFiltersSchema } from "@/lib/validations/student.schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { StudentStatusBadge } from "@/components/admin/status-badges";
import { StudentsFilterBar } from "@/components/admin/students-filter-bar";
import { Pagination } from "@/components/admin/pagination";
import { DeleteStudentButton } from "@/components/admin/delete-student-button";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { formatGpa, levelOrdinalAr } from "@/lib/utils/format";

export const metadata = { title: "الطلاب | لوحة التحكم" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminStudentsPage({ searchParams }: PageProps) {
  const actor = await requireStaffActor();
  const params = await searchParams;

  if (!actor.universityId) {
    return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;
  }

  const [faculties, levels] = await Promise.all([
    getFaculties(actor.universityId),
    getAcademicLevels(actor.universityId),
  ]);

  const departments = params.faculty_id ? await getDepartments(params.faculty_id) : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">الطلاب</h1>
          <p className="text-sm text-gray-500 mt-0.5">إدارة بيانات الطلاب وحساباتهم الأكاديمية</p>
        </div>
        <Button asChild>
          <Link href="/admin/students/new">
            <Plus className="w-4 h-4" aria-hidden="true" />
            إضافة طالب
          </Link>
        </Button>
      </div>

      <StudentsFilterBar faculties={faculties} departments={departments} academicLevels={levels} />

      <Suspense fallback={<TableSkeleton />}>
        <StudentsTable
          universityId={actor.universityId}
          canDelete={actor.role === "admin"}
          searchParams={params}
        />
      </Suspense>
    </div>
  );
}

async function StudentsTable({
  universityId,
  canDelete,
  searchParams,
}: {
  universityId: string;
  canDelete: boolean;
  searchParams: Record<string, string | undefined>;
}) {
  const parsed = studentSearchFiltersSchema.safeParse({
    query: searchParams.query,
    faculty_id: searchParams.faculty_id,
    department_id: searchParams.department_id,
    academic_level_id: searchParams.academic_level_id,
    status: searchParams.status,
    page: searchParams.page ? Number(searchParams.page) : 1,
    pageSize: 20,
  });

  const filters = parsed.success
    ? parsed.data
    : { page: 1, pageSize: 20, query: undefined, faculty_id: undefined, department_id: undefined, academic_level_id: undefined, status: undefined };

  const result = await searchStudents(filters);

  if (result.items.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title="لا يوجد طلاب مطابقون"
          description="جرّب تعديل عوامل البحث أو الفلاتر، أو أضف طالبًا جديدًا."
        />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>الطالب</TableHead>
            <TableHead>رقم القيد</TableHead>
            <TableHead>الكلية / القسم</TableHead>
            <TableHead>المستوى</TableHead>
            <TableHead>المعدل</TableHead>
            <TableHead>الحالة</TableHead>
            <TableHead>إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {result.items.map((student) => (
            <TableRow key={student.id}>
              <TableCell>
                <div className="font-semibold text-gray-800">{student.full_name}</div>
                <div className="text-xs text-gray-400">{student.email}</div>
              </TableCell>
              <TableCell className="font-mono text-xs">{student.student_number}</TableCell>
              <TableCell>
                <div>{student.faculty.name}</div>
                <div className="text-xs text-gray-400">{student.department.name}</div>
              </TableCell>
              <TableCell>{levelOrdinalAr(student.academic_level.level_order)}</TableCell>
              <TableCell className="font-semibold">{formatGpa(student.gpa)}</TableCell>
              <TableCell>
                <StudentStatusBadge status={student.status} />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Button asChild variant="ghost" size="icon">
                    <Link href={`/admin/students/${student.id}/edit`} aria-label="تعديل">
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  {canDelete && <DeleteStudentButton studentId={student.id} studentName={student.full_name} />}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination page={result.page} totalPages={result.totalPages} />
    </Card>
  );
}

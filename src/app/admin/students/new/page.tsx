import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getFaculties, getDepartments, getAcademicLevels } from "@/lib/services/reference.service";
import { StudentForm } from "@/components/admin/student-form";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "إضافة طالب | لوحة التحكم" };

export default async function NewStudentPage() {
  const actor = await requireStaffActor();

  if (!actor.universityId) {
    return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;
  }

  const faculties = await getFaculties(actor.universityId);
  const academicLevels = await getAcademicLevels(actor.universityId);

  const departmentsByFaculty: Record<string, Awaited<ReturnType<typeof getDepartments>>> = {};
  for (const faculty of faculties) {
    departmentsByFaculty[faculty.id] = await getDepartments(faculty.id);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">إضافة طالب جديد</h1>
        <p className="text-sm text-gray-500 mt-0.5">أدخل بيانات الطالب الأساسية والأكاديمية</p>
      </div>
      <StudentForm
        universityId={actor.universityId}
        faculties={faculties}
        departmentsByFaculty={departmentsByFaculty}
        academicLevels={academicLevels}
      />
    </div>
  );
}

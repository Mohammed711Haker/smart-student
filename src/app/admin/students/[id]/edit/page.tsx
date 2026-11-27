import { notFound } from "next/navigation";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getStudentById } from "@/lib/services/student.service";
import { getFaculties, getDepartments, getAcademicLevels } from "@/lib/services/reference.service";
import { StudentForm } from "@/components/admin/student-form";

export const metadata = { title: "تعديل بيانات الطالب | لوحة التحكم" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditStudentPage({ params }: PageProps) {
  const { id } = await params;
  const actor = await requireStaffActor();
  const student = await getStudentById(id);

  if (!student || !actor.universityId) {
    notFound();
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
        <h1 className="text-xl font-bold text-gray-800">تعديل بيانات الطالب</h1>
        <p className="text-sm text-gray-500 mt-0.5">{student.full_name}</p>
      </div>
      <StudentForm
        universityId={actor.universityId}
        faculties={faculties}
        departmentsByFaculty={departmentsByFaculty}
        academicLevels={academicLevels}
        student={student}
      />
    </div>
  );
}

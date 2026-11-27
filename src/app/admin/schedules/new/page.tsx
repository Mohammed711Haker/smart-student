import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getSemesters, getFaculties, getDepartments, getAcademicLevels, getInstructors, getClassrooms } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ScheduleForm } from "@/components/admin/forms/schedule-form";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "إضافة جلسة | لوحة التحكم" };

export default async function NewSchedulePage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const [semesters, faculties, levels, instructors, classrooms] = await Promise.all([
    getSemesters(actor.universityId),
    getFaculties(actor.universityId),
    getAcademicLevels(actor.universityId),
    getInstructors(actor.universityId),
    getClassrooms(actor.universityId),
  ]);

  const supabase = await createSupabaseServerClient();
  const { data: courses } = await supabase.from("courses").select("id,name,code,department_id").eq("university_id", actor.universityId).eq("is_active", true);
  const allDepts = (await Promise.all(faculties.map((f) => getDepartments(f.id)))).flat();

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-gray-800">إضافة جلسة دراسية</h1>
        <p className="text-sm text-gray-500 mt-0.5">أدخل تفاصيل الجلسة في الجدول الدراسي</p>
      </div>
      <ScheduleForm
        universityId={actor.universityId}
        semesters={semesters}
        faculties={faculties}
        allDepartments={allDepts}
        levels={levels}
        courses={courses ?? []}
        instructors={instructors}
        classrooms={classrooms}
      />
    </div>
  );
}

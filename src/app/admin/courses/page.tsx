import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getFaculties, getAcademicLevels } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createCourse, updateCourse, deleteCourse } from "@/features/courses/actions";
import { EntityManager } from "@/components/admin/entity-manager";
import { CourseForm } from "@/components/admin/forms/course-form";
import { EmptyState } from "@/components/shared/empty-state";
import type { Course, Department } from "@/types";

export const metadata = { title: "المقررات | لوحة التحكم" };

export default async function AdminCoursesPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const supabase = await createSupabaseServerClient();
  const [faculties, levels, { data: courses }] = await Promise.all([
    getFaculties(actor.universityId),
    getAcademicLevels(actor.universityId),
    supabase.from("courses")
      .select("*, department:departments(id,name)")
      .eq("university_id", actor.universityId)
      .order("code"),
  ]);

  const { data: allDepartments } = await supabase
    .from("departments")
    .select("*")
    .in("faculty_id", faculties.map((f) => f.id));

  const items = (courses ?? []) as (Course & { department: Pick<Department, "id" | "name"> })[];

  return (
    <EntityManager<typeof items[0]>
      title="المقررات الدراسية"
      emptyTitle="لا توجد مقررات مضافة بعد"
      items={items}
      columns={[
        { header: "رمز المقرر", render: (c) => <span className="font-mono text-xs font-bold">{c.code}</span> },
        { header: "اسم المقرر", render: (c) => <span className="font-semibold">{c.name}</span> },
        { header: "القسم", render: (c) => c.department.name },
        { header: "الساعات", render: (c) => `${c.credit_hours} ساعات` },
      ]}
      renderForm={({ item, onSubmit, isPending }) => (
        <CourseForm
          universityId={actor.universityId!}
          faculties={faculties}
          allDepartments={allDepartments ?? []}
          levels={levels}
          course={item}
          onSubmit={onSubmit}
          isPending={isPending}
        />
      )}
      onCreate={(data) => createCourse(data as Parameters<typeof createCourse>[0])}
      onUpdate={(id, data) => updateCourse({ id, ...data } as Parameters<typeof updateCourse>[0])}
      onDelete={(id) => deleteCourse(id)}
      canDelete={actor.role === "admin"}
      itemLabel={(c) => c.name}
    />
  );
}

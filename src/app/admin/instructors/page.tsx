import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getInstructors, getFaculties, getDepartments } from "@/lib/services/reference.service";
import { createInstructor, updateInstructor, deleteInstructor } from "@/features/instructors/actions";
import { EntityManager } from "@/components/admin/entity-manager";
import { InstructorForm } from "@/components/admin/forms/instructor-form";
import { EmptyState } from "@/components/shared/empty-state";
import type { Instructor } from "@/types";

export const metadata = { title: "المدرسون | لوحة التحكم" };

export default async function AdminInstructorsPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const [instructors, faculties] = await Promise.all([
    getInstructors(actor.universityId),
    getFaculties(actor.universityId),
  ]);

  const allDepts = (await Promise.all(faculties.map((f) => getDepartments(f.id)))).flat();

  return (
    <EntityManager<Instructor>
      title="المدرسون"
      emptyTitle="لا يوجد مدرسون مضافون بعد"
      items={instructors}
      columns={[
        { header: "الاسم الكامل", render: (i) => <span className="font-semibold">{i.full_name}</span> },
        { header: "اللقب العلمي", render: (i) => i.title ?? "—" },
        { header: "البريد الإلكتروني", render: (i) => <span className="text-xs">{i.email}</span> },
        { header: "الحالة", render: (i) => i.is_active ? <span className="text-emerald-600 font-medium">نشط</span> : <span className="text-gray-400">غير نشط</span> },
      ]}
      renderForm={({ item, onSubmit, isPending }) => (
        <InstructorForm
          universityId={actor.universityId!}
          faculties={faculties}
          allDepartments={allDepts}
          instructor={item}
          onSubmit={onSubmit}
          isPending={isPending}
        />
      )}
      onCreate={(data) => createInstructor(data as Parameters<typeof createInstructor>[0])}
      onUpdate={(id, data) => updateInstructor({ id, ...data } as Parameters<typeof updateInstructor>[0])}
      onDelete={(id) => deleteInstructor(id)}
      canDelete={actor.role === "admin"}
      itemLabel={(i) => i.full_name}
    />
  );
}

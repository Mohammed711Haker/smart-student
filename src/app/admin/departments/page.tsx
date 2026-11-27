import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getFaculties } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createDepartment, updateDepartment, deleteDepartment } from "@/features/departments/actions";
import { EntityManager } from "@/components/admin/entity-manager";
import { DepartmentForm } from "@/components/admin/forms/department-form";
import { EmptyState } from "@/components/shared/empty-state";
import type { Department, Faculty } from "@/types";

export const metadata = { title: "الأقسام | لوحة التحكم" };

export default async function AdminDepartmentsPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const faculties = await getFaculties(actor.universityId);
  const supabase = await createSupabaseServerClient();

  const { data: departments } = await supabase
    .from("departments")
    .select("*, faculty:faculties(id,name)")
    .in("faculty_id", faculties.map((f) => f.id))
    .order("name");

  const items = (departments ?? []) as (Department & { faculty: Pick<Faculty, "id" | "name"> })[];

  return (
    <EntityManager<typeof items[0]>
      title="الأقسام"
      emptyTitle="لا توجد أقسام مضافة بعد"
      items={items}
      columns={[
        { header: "اسم القسم", render: (d) => <span className="font-semibold">{d.name}</span> },
        { header: "الرمز", render: (d) => <span className="font-mono text-xs">{d.code}</span> },
        { header: "الكلية", render: (d) => d.faculty.name },
        { header: "رئيس القسم", render: (d) => d.head_name ?? "—" },
      ]}
      renderForm={({ item, onSubmit, isPending }) => (
        <DepartmentForm
          faculties={faculties}
          department={item}
          onSubmit={onSubmit}
          isPending={isPending}
        />
      )}
      onCreate={(data) => createDepartment(data as Parameters<typeof createDepartment>[0])}
      onUpdate={(id, data) => updateDepartment({ id, ...data } as Parameters<typeof updateDepartment>[0])}
      onDelete={(id) => deleteDepartment(id)}
      canDelete={actor.role === "admin"}
      itemLabel={(d) => d.name}
    />
  );
}

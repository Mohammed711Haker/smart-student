import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getFaculties } from "@/lib/services/reference.service";
import { createFaculty, updateFaculty, deleteFaculty } from "@/features/faculties/actions";
import { EntityManager } from "@/components/admin/entity-manager";
import { FacultyForm } from "@/components/admin/forms/faculty-form";
import { EmptyState } from "@/components/shared/empty-state";
import type { Faculty } from "@/types";

export const metadata = { title: "الكليات | لوحة التحكم" };

export default async function AdminFacultiesPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const faculties = await getFaculties(actor.universityId);

  return (
    <EntityManager<Faculty>
      title="الكليات"
      emptyTitle="لا توجد كليات مضافة بعد"
      items={faculties}
      columns={[
        { header: "اسم الكلية", render: (f) => <span className="font-semibold">{f.name}</span> },
        { header: "الرمز", render: (f) => <span className="font-mono text-xs">{f.code}</span> },
        { header: "العميد", render: (f) => f.dean_name ?? "—" },
        { header: "الحالة", render: (f) => f.is_active ? "نشطة" : "معطلة" },
      ]}
      renderForm={({ item, onSubmit, isPending }) => (
        <FacultyForm
          universityId={actor.universityId!}
          faculty={item}
          onSubmit={onSubmit}
          isPending={isPending}
        />
      )}
      onCreate={(data) => createFaculty(data as Parameters<typeof createFaculty>[0])}
      onUpdate={(id, data) => updateFaculty({ id, ...data } as Parameters<typeof updateFaculty>[0])}
      onDelete={(id) => deleteFaculty(id)}
      canDelete={actor.role === "admin"}
      itemLabel={(f) => f.name}
    />
  );
}

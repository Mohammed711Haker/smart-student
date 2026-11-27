import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createActivity, updateActivity, deleteActivity } from "@/features/announcements/actions";
import { EntityManager } from "@/components/admin/entity-manager";
import { ActivityForm } from "@/components/admin/forms/activity-form";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDateAr } from "@/lib/utils/format";
import type { Activity } from "@/types";

export const metadata = { title: "الأنشطة | لوحة التحكم" };

const CATEGORY_LABELS: Record<string, string> = {
  event: "فعالية", workshop: "ورشة عمل", competition: "مسابقة", seminar: "ندوة",
};

export default async function AdminActivitiesPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const supabase = await createSupabaseServerClient();
  const { data: activities } = await supabase
    .from("activities")
    .select("*")
    .eq("university_id", actor.universityId)
    .order("start_date", { ascending: false });

  const items = (activities ?? []) as Activity[];

  return (
    <EntityManager<Activity>
      title="الأنشطة والفعاليات"
      emptyTitle="لا توجد أنشطة بعد"
      items={items}
      columns={[
        { header: "العنوان", render: (a) => <span className="font-semibold">{a.title}</span> },
        { header: "النوع", render: (a) => <Badge variant="info">{CATEGORY_LABELS[a.category] ?? a.category}</Badge> },
        { header: "التاريخ", render: (a) => formatDateAr(a.start_date) },
        { header: "المكان", render: (a) => a.location ?? "—" },
        { header: "الحالة", render: (a) => a.is_published ? <Badge variant="success">منشور</Badge> : <Badge variant="neutral">مخفي</Badge> },
      ]}
      renderForm={({ item, onSubmit, isPending }) => (
        <ActivityForm
          universityId={actor.universityId!}
          activity={item}
          onSubmit={onSubmit}
          isPending={isPending}
        />
      )}
      onCreate={(data) => createActivity(data as Parameters<typeof createActivity>[0])}
      onUpdate={(id, data) => updateActivity(id, data as Parameters<typeof updateActivity>[1])}
      onDelete={(id) => deleteActivity(id)}
      canDelete={actor.role === "admin"}
      itemLabel={(a) => a.title}
    />
  );
}

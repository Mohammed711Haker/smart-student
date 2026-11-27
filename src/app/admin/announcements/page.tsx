import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAnnouncement, updateAnnouncement, deleteAnnouncement } from "@/features/announcements/actions";
import { EntityManager } from "@/components/admin/entity-manager";
import { AnnouncementForm } from "@/components/admin/forms/announcement-form";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import type { Announcement } from "@/types";

export const metadata = { title: "الإعلانات | لوحة التحكم" };

export default async function AdminAnnouncementsPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const supabase = await createSupabaseServerClient();
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("university_id", actor.universityId)
    .order("created_at", { ascending: false });

  const items = (announcements ?? []) as Announcement[];

  return (
    <EntityManager<Announcement>
      title="الإعلانات"
      emptyTitle="لا توجد إعلانات بعد"
      items={items}
      columns={[
        { header: "العنوان", render: (a) => <span className="font-semibold">{a.title}</span> },
        { header: "الحالة", render: (a) => (
          <Badge variant={a.status === "published" ? "success" : a.status === "draft" ? "warning" : "neutral"}>
            {a.status === "published" ? "منشور" : a.status === "draft" ? "مسودة" : "مؤرشف"}
          </Badge>
        )},
        { header: "مثبّت", render: (a) => a.is_pinned ? "✅" : "—" },
        { header: "تاريخ النشر", render: (a) => a.published_at ? new Date(a.published_at).toLocaleDateString("ar-EG") : "—" },
      ]}
      renderForm={({ item, onSubmit, isPending }) => (
        <AnnouncementForm
          universityId={actor.universityId!}
          announcement={item}
          onSubmit={onSubmit}
          isPending={isPending}
        />
      )}
      onCreate={(data) => createAnnouncement(data as Parameters<typeof createAnnouncement>[0])}
      onUpdate={(id, data) => updateAnnouncement(id, data as Parameters<typeof updateAnnouncement>[1])}
      onDelete={(id) => deleteAnnouncement(id)}
      canDelete={actor.role === "admin"}
      itemLabel={(a) => a.title}
    />
  );
}

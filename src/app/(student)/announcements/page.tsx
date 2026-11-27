import { Suspense } from "react";
import { Megaphone } from "lucide-react";
import { getPublishedAnnouncements } from "@/lib/services/announcement.service";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { formatDateAr } from "@/lib/utils/format";

export const metadata = { title: "الإعلانات | الطالب الذكي" };

export default function AnnouncementsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="الإعلانات" backHref="/home" />
      <Suspense fallback={<ListRowsSkeleton rows={3} />}>
        <AnnouncementsContent />
      </Suspense>
    </div>
  );
}

async function AnnouncementsContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  const announcements = await getPublishedAnnouncements(profile?.university_id);

  if (announcements.length === 0) {
    return <EmptyState icon={Megaphone} title="لا توجد إعلانات حالياً" />;
  }

  return (
    <div className="flex-1 pt-3.5 pb-5">
      {announcements.map((announcement) => (
        <div
          key={announcement.id}
          className="mx-3.5 mb-3 bg-white rounded-app border border-gray-200 shadow-soft p-3.5"
        >
          <div className="flex items-center gap-2 mb-1.5">
            {announcement.is_pinned && (
              <span className="text-[10px] font-bold text-gold bg-gold-light/40 px-2 py-0.5 rounded-full">
                مثبّت
              </span>
            )}
            <span className="text-[11px] text-gray-400">
              {announcement.published_at ? formatDateAr(announcement.published_at) : ""}
            </span>
          </div>
          <div className="text-sm font-bold text-gray-800 mb-1">{announcement.title}</div>
          <div className="text-xs text-gray-600 leading-relaxed">{announcement.body}</div>
        </div>
      ))}
    </div>
  );
}

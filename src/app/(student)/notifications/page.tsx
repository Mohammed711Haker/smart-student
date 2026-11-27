import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BellOff } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getStudentNotifications, getReadNotificationIds } from "@/lib/services/notification.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { NotificationRow } from "@/components/student/notification-row";

export const metadata = { title: "الإشعارات | الطالب الذكي" };

export default function NotificationsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="الإشعارات" backHref="/home" />
      <Suspense fallback={<ListRowsSkeleton rows={4} />}>
        <NotificationsContent />
      </Suspense>
    </div>
  );
}

async function NotificationsContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const [notifications, readIds] = await Promise.all([
    getStudentNotifications(),
    getReadNotificationIds(profile.id),
  ]);

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon={BellOff}
        title="لا توجد إشعارات حالياً"
        description="ستظهر هنا أي إشعارات جديدة من الجامعة أو شؤون الطلاب."
      />
    );
  }

  return (
    <div className="flex-1 pt-3.5 pb-5">
      {notifications.map((notification) => (
        <NotificationRow
          key={notification.id}
          notification={notification}
          isRead={readIds.has(notification.id)}
        />
      ))}
    </div>
  );
}

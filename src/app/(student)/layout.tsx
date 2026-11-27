import { requireStudentProfile } from "@/lib/auth/require-student-profile";
import { getUnreadNotificationCount } from "@/lib/services/notification.service";
import { BottomNav } from "@/components/student/bottom-nav";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireStudentProfile();
  const unreadCount = await getUnreadNotificationCount(profile.id);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 max-w-md mx-auto">
      {children}
      <BottomNav unreadNotificationCount={unreadCount} />
    </div>
  );
}

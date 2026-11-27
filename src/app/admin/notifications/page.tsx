import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getFaculties, getDepartments, getAcademicLevels } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/shared/empty-state";
import { Card } from "@/components/ui/card";
import { SendNotificationPanel } from "@/components/admin/send-notification-panel";
import { formatDateTimeAr } from "@/lib/utils/format";

export const metadata = { title: "الإشعارات | لوحة التحكم" };

const AUDIENCE_LABELS: Record<string, string> = {
  all: "جميع الطلاب", faculty: "كلية محددة",
  department: "قسم محدد", level: "مستوى محدد", student: "طالب محدد",
};

export default async function AdminNotificationsPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const [faculties, levels] = await Promise.all([
    getFaculties(actor.universityId),
    getAcademicLevels(actor.universityId),
  ]);

  const allDepts = (await Promise.all(faculties.map((f) => getDepartments(f.id)))).flat();

  const supabase = await createSupabaseServerClient();
  const { data: recentNotifs } = await supabase
    .from("notifications")
    .select("*")
    .eq("university_id", actor.universityId)
    .order("sent_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">الإشعارات</h1>
        <p className="text-sm text-gray-500 mt-0.5">أرسل إشعارات للطلاب حسب الجمهور المستهدف</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Send Panel */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-gray-700">إرسال إشعار جديد</h2>
          <SendNotificationPanel
            universityId={actor.universityId}
            faculties={faculties}
            departments={allDepts}
            academicLevels={levels}
          />
        </div>

        {/* Recent Notifications */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-gray-700">آخر الإشعارات المرسلة</h2>
          <Card className="p-0 overflow-hidden">
            {!recentNotifs || recentNotifs.length === 0 ? (
              <EmptyState title="لا توجد إشعارات مرسلة بعد" />
            ) : (
              <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                {recentNotifs.map((n) => (
                  <div key={n.id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm text-gray-800 truncate">{n.title}</div>
                        <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</div>
                      </div>
                      <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0">
                        {AUDIENCE_LABELS[n.audience] ?? n.audience}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1.5">
                      {formatDateTimeAr(n.sent_at)}
                      {n.sent_by && ` • ${n.sent_by}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

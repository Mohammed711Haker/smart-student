import { Suspense } from "react";
import { Users, GraduationCap, BookOpen, AlertCircle } from "lucide-react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getAdminDashboardStats, getRecentAuditLogs } from "@/lib/services/dashboard.service";
import { Card } from "@/components/ui/card";
import { TableSkeleton } from "@/components/shared/skeletons";
import { EmptyState } from "@/components/shared/empty-state";
import { ScrollText } from "lucide-react";
import { auditActionLabelAr, formatDateTimeAr } from "@/lib/utils/format";

export const metadata = { title: "لوحة المعلومات | الطالب الذكي" };

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">لوحة المعلومات</h1>
        <p className="text-sm text-gray-500 mt-0.5">نظرة عامة على إحصائيات النظام</p>
      </div>
      <Suspense fallback={<TableSkeleton rows={4} />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  const actor = await requireStaffActor();
  if (!actor.universityId) {
    return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" description="تواصل مع مدير النظام لإكمال الإعداد." />;
  }

  const [stats, recentLogs] = await Promise.all([
    getAdminDashboardStats(actor.universityId),
    getRecentAuditLogs(actor.universityId, 8),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Users} label="الطلاب النشطون" value={stats?.active_students ?? 0} tone="green" />
        <StatCard icon={GraduationCap} label="المدرسون" value={stats?.active_instructors ?? 0} tone="blue" />
        <StatCard icon={BookOpen} label="المقررات النشطة" value={stats?.active_courses ?? 0} tone="purple" />
        <StatCard
          icon={AlertCircle}
          label="رسوم متأخرة"
          value={stats?.overdue_payments ?? 0}
          tone="red"
        />
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-gray-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-gray-700">آخر الأنشطة</h2>
        </div>
        {recentLogs.length === 0 ? (
          <EmptyState title="لا توجد أنشطة مسجلة بعد" />
        ) : (
          <div className="divide-y divide-gray-100">
            {recentLogs.map((log) => (
              <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-800">{auditActionLabelAr(log.action)}</div>
                  <div className="text-xs text-gray-400 truncate">{log.actor_name ?? log.actor_clerk_user_id}</div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {formatDateTimeAr(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  tone: "green" | "blue" | "purple" | "red";
}) {
  const toneClass = {
    green: "bg-green-50 text-green-700",
    blue: "bg-blue-50 text-blue-700",
    purple: "bg-purple-50 text-purple-700",
    red: "bg-red-50 text-red-700",
  }[tone];

  return (
    <Card className="p-4">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${toneClass}`}>
        <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
      </div>
      <div className="text-2xl font-extrabold text-gray-800">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </Card>
  );
}

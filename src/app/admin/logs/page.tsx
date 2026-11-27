import { Suspense } from "react";
import { requireAdminActor } from "@/lib/auth/require-staff-actor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Pagination } from "@/components/admin/pagination";
import { auditActionLabelAr, formatDateTimeAr } from "@/lib/utils/format";
import { ScrollText } from "lucide-react";

export const metadata = { title: "سجلات النظام | لوحة التحكم" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

const PAGE_SIZE = 30;

export default async function AdminLogsPage({ searchParams }: PageProps) {
  const actor = await requireAdminActor();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">سجلات النظام</h1>
        <p className="text-sm text-gray-500 mt-0.5">سجل كامل بجميع الإجراءات الإدارية — للمراجعة فقط</p>
      </div>
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <LogsTable universityId={actor.universityId!} searchParams={await searchParams} />
      </Suspense>
    </div>
  );
}

async function LogsTable({ universityId, searchParams }: { universityId: string; searchParams: Record<string, string | undefined> }) {
  const page = Number(searchParams.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createSupabaseServerClient();
  const { data: logs, count } = await supabase
    .from("audit_logs")
    .select("*", { count: "exact" })
    .eq("university_id", universityId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (!logs || logs.length === 0) {
    return <EmptyState icon={ScrollText} title="لا توجد سجلات بعد" description="ستظهر هنا جميع الإجراءات الإدارية التي تُنفَّذ على النظام." />;
  }

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  const ROLE_LABELS: Record<string, string> = {
    admin: "مدير", student_affairs: "شؤون طلاب", student: "طالب",
  };

  return (
    <Card className="overflow-hidden p-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>الإجراء</TableHead>
            <TableHead>المنفذ</TableHead>
            <TableHead>الصلاحية</TableHead>
            <TableHead>نوع الكيان</TableHead>
            <TableHead>التاريخ والوقت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell>
                <span className="font-semibold text-gray-800">{auditActionLabelAr(log.action)}</span>
              </TableCell>
              <TableCell>
                <div className="text-sm">{log.actor_name ?? "—"}</div>
                {log.actor_clerk_user_id && (
                  <div className="text-xs text-gray-400 font-mono truncate max-w-[120px]">{log.actor_clerk_user_id}</div>
                )}
              </TableCell>
              <TableCell>
                {log.actor_role ? (
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                    {ROLE_LABELS[log.actor_role] ?? log.actor_role}
                  </span>
                ) : "—"}
              </TableCell>
              <TableCell>
                <span className="text-xs font-mono text-gray-500">{log.entity_type}</span>
              </TableCell>
              <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                {formatDateTimeAr(log.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination page={page} totalPages={totalPages} />
    </Card>
  );
}

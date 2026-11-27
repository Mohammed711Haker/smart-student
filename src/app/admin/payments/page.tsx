import { Suspense } from "react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { PaymentStatusBadge } from "@/components/admin/status-badges";
import { AddPaymentButton } from "@/components/admin/add-payment-button";
import { formatCurrencyYER, formatDateAr } from "@/lib/utils/format";
import { Wallet } from "lucide-react";

export const metadata = { title: "الرسوم الدراسية | لوحة التحكم" };

export default async function AdminPaymentsPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">الرسوم الدراسية</h1>
          <p className="text-sm text-gray-500 mt-0.5">إدارة مدفوعات الطلاب</p>
        </div>
        <AddPaymentButton universityId={actor.universityId} />
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <PaymentsTable universityId={actor.universityId} />
      </Suspense>
    </div>
  );
}

async function PaymentsTable({ universityId }: { universityId: string }) {
  const supabase = await createSupabaseServerClient();

  const { data: payments } = await supabase
    .from("payments")
    .select(`*, student:students(id, full_name, student_number)`)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!payments || payments.length === 0) {
    return <EmptyState icon={Wallet} title="لا توجد مدفوعات مسجلة بعد" />;
  }

  const totalPaid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0);
  const totalPending = payments.filter((p) => p.status === "pending" || p.status === "overdue").reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="p-4">
          <div className="text-xs text-gray-500">إجمالي المدفوع</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">{formatCurrencyYER(totalPaid)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-500">إجمالي المتبقي</div>
          <div className="text-xl font-bold text-red-600 mt-1">{formatCurrencyYER(totalPending)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-500">عدد السجلات</div>
          <div className="text-xl font-bold text-gray-800 mt-1">{payments.length}</div>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الطالب</TableHead>
              <TableHead>البيان</TableHead>
              <TableHead>المبلغ</TableHead>
              <TableHead>تاريخ الاستحقاق</TableHead>
              <TableHead>الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="font-semibold">{(p.student as { full_name: string } | null)?.full_name ?? "—"}</div>
                  <div className="text-xs text-gray-400 font-mono">{(p.student as { student_number: string } | null)?.student_number}</div>
                </TableCell>
                <TableCell>{p.description}</TableCell>
                <TableCell className="font-semibold">{formatCurrencyYER(Number(p.amount))}</TableCell>
                <TableCell>{p.due_date ? formatDateAr(p.due_date) : "—"}</TableCell>
                <TableCell><PaymentStatusBadge status={p.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

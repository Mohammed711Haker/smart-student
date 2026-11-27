import { redirect } from "next/navigation";
import { Suspense } from "react";
import { WalletCards } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getStudentPayments, summarizePayments } from "@/lib/services/payment.service";
import { PageHeader } from "@/components/student/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { formatCurrencyYER, formatDateAr } from "@/lib/utils/format";
import type { Payment } from "@/types";

export const metadata = { title: "الرسوم الدراسية | الطالب الذكي" };

export default function PaymentsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="الرسوم الدراسية" />
      <Suspense fallback={<ListRowsSkeleton rows={3} />}>
        <PaymentsContent />
      </Suspense>
    </div>
  );
}

async function PaymentsContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const payments = await getStudentPayments(profile.id);

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={WalletCards}
        title="لا توجد دفعات مسجلة"
        description="ستظهر هنا سجلات رسومك الدراسية فور إضافتها من قبل الإدارة المالية."
      />
    );
  }

  const { totalPaid, totalOutstanding } = summarizePayments(payments);

  return (
    <div className="flex-1 pb-5">
      <div className="mx-3.5 mt-3.5 bg-green-800 rounded-app p-4 text-white">
        <div className="text-xs opacity-70">إجمالي المدفوع — الفصل الحالي</div>
        <div className="text-3xl font-extrabold text-gold my-1">{formatCurrencyYER(totalPaid)}</div>
        <div className="flex gap-1.5 mt-2.5">
          <div className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-center">
            <div className="text-xs font-bold text-emerald-300">مدفوع</div>
            <div className="text-sm font-bold">{formatCurrencyYER(totalPaid)}</div>
          </div>
          <div className="flex-1 bg-red-500/20 rounded-xl px-3 py-2 text-center">
            <div className="text-xs font-bold text-red-300">متبقي</div>
            <div className="text-sm font-bold">{formatCurrencyYER(totalOutstanding)}</div>
          </div>
        </div>
      </div>

      <div className="mx-3.5 mt-3.5 bg-white rounded-app border border-gray-200 overflow-hidden">
        <div className="px-3.5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-600">
          سجل المدفوعات
        </div>
        {payments.map((payment) => (
          <PaymentRow key={payment.id} payment={payment} />
        ))}
      </div>
    </div>
  );
}

function PaymentRow({ payment }: { payment: Payment }) {
  const statusMeta = getStatusMeta(payment.status);

  return (
    <div className="px-3.5 py-3 border-b border-gray-100 last:border-b-0 flex justify-between items-center">
      <div>
        <div className="text-[13px] font-semibold text-gray-800">{payment.description}</div>
        <div className="text-[11px] text-gray-400">
          {payment.paid_date
            ? formatDateAr(payment.paid_date)
            : payment.due_date
              ? `الاستحقاق: ${formatDateAr(payment.due_date)}`
              : ""}
        </div>
      </div>
      <div className="text-left">
        <div className={`text-[13px] font-bold ${statusMeta.amountColor}`}>
          {formatCurrencyYER(payment.amount)}
        </div>
        <div className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-block ${statusMeta.badgeClass}`}>
          {statusMeta.label}
        </div>
      </div>
    </div>
  );
}

function getStatusMeta(status: Payment["status"]) {
  switch (status) {
    case "paid":
      return { label: "مدفوع ✓", badgeClass: "bg-emerald-100 text-emerald-800", amountColor: "text-emerald-600" };
    case "pending":
      return { label: "غير مدفوع", badgeClass: "bg-red-100 text-red-800", amountColor: "text-red-600" };
    case "overdue":
      return { label: "متأخر", badgeClass: "bg-red-100 text-red-800", amountColor: "text-red-600" };
    case "cancelled":
      return { label: "ملغى", badgeClass: "bg-gray-100 text-gray-600", amountColor: "text-gray-500" };
    case "refunded":
      return { label: "مسترد", badgeClass: "bg-blue-100 text-blue-800", amountColor: "text-blue-600" };
  }
}

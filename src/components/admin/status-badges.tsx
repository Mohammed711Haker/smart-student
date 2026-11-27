import { Badge } from "@/components/ui/badge";
import type { StudentStatus, PaymentStatus } from "@/types/database.types";

const STUDENT_STATUS_META: Record<StudentStatus, { label: string; variant: "success" | "warning" | "danger" | "neutral" | "info" }> = {
  active: { label: "نشط", variant: "success" },
  suspended: { label: "موقوف", variant: "danger" },
  graduated: { label: "متخرج", variant: "info" },
  withdrawn: { label: "منسحب", variant: "neutral" },
  on_leave: { label: "إجازة", variant: "warning" },
};

export function StudentStatusBadge({ status }: { status: StudentStatus }) {
  const meta = STUDENT_STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; variant: "success" | "warning" | "danger" | "neutral" | "info" }> = {
  paid: { label: "مدفوع", variant: "success" },
  pending: { label: "غير مدفوع", variant: "warning" },
  overdue: { label: "متأخر", variant: "danger" },
  cancelled: { label: "ملغى", variant: "neutral" },
  refunded: { label: "مسترد", variant: "info" },
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

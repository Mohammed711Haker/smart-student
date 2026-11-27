import type { DayOfWeek } from "@/types/database.types";

const dayNamesAr: Record<DayOfWeek, string> = {
  sunday: "الأحد",
  monday: "الاثنين",
  tuesday: "الثلاثاء",
  wednesday: "الأربعاء",
  thursday: "الخميس",
  friday: "الجمعة",
  saturday: "السبت",
};

export function dayNameAr(day: DayOfWeek): string {
  return dayNamesAr[day];
}

/** Formats "13:00:00" (Postgres time) → "01:00 م" */
export function formatTimeAr(time: string): string {
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const period = hour >= 12 ? "م" : "ص";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

export function formatCurrencyYER(amount: number, currency = "YER"): string {
  if (currency === "USD") {
    return "$" + new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount);
  }
  return new Intl.NumberFormat("ar-YE", { maximumFractionDigits: 0 }).format(amount) + " ر.ي";
}

export function formatDateAr(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTimeAr(isoDate: string): string {
  return new Date(isoDate).toLocaleString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Human-readable Arabic labels for the `action` strings written by
 * writeAuditLog() across the codebase (see grep for "action:" in
 * src/features/*\/actions.ts and the Clerk webhook). Falls back to
 * the raw action string for anything not yet mapped, so a new action
 * type added later never silently disappears from the logs UI.
 */
const auditActionLabels: Record<string, string> = {
  student_created: "إنشاء طالب جديد",
  student_updated: "تعديل بيانات طالب",
  student_deleted: "حذف طالب",
  student_self_profile_updated: "تحديث الملف الشخصي (طالب)",
  clerk_account_linked: "ربط حساب تسجيل دخول",
  grade_upserted: "إدخال/تعديل درجة",
  grades_bulk_imported: "استيراد درجات (ملف Excel)",
  notification_sent: "إرسال إشعار",
  payment_created: "تسجيل دفعة",
  payment_marked_paid: "تحديث حالة دفعة إلى مدفوع",
  attendance_marked: "تسجيل حضور",
};

export function auditActionLabelAr(action: string): string {
  return auditActionLabels[action] ?? action;
}

export function formatGpa(gpa: number): string {
  return gpa.toFixed(2);
}

const levelNameToOrdinal: Record<number, string> = {
  1: "الأول",
  2: "الثاني",
  3: "الثالث",
  4: "الرابع",
  5: "الخامس",
  6: "السادس",
};

export function levelOrdinalAr(levelOrder: number): string {
  return levelNameToOrdinal[levelOrder] ?? String(levelOrder);
}

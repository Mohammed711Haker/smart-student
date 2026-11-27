"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import { recordPayment, markPaymentPaid } from "@/lib/services/payment.service";
import {
  createPaymentSchema,
  markPaidSchema,
  type CreatePaymentInput,
  type MarkPaidInput,
} from "@/lib/validations/payment.schema";
import type { ActionResult, Payment } from "@/types";

export async function createPaymentAction(input: CreatePaymentInput): Promise<ActionResult<Payment>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = createPaymentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { data, error } = await recordPayment({
    universityId: parsed.data.university_id,
    studentId: parsed.data.student_id,
    semesterId: parsed.data.semester_id ?? null,
    description: parsed.data.description,
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    dueDate: parsed.data.due_date ?? null,
    status: parsed.data.status,
  });

  if (error || !data) {
    return { success: false, error: "تعذر إنشاء الدفعة: " + (error?.message ?? "خطأ غير معروف") };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "payment_created",
    entityType: "payments",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/payments");
  return { success: true, data };
}

export async function markPaymentPaidAction(input: MarkPaidInput): Promise<ActionResult<Payment>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = markPaidSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { data, error } = await markPaymentPaid(parsed.data.payment_id, parsed.data.paid_date);

  if (error || !data) {
    return { success: false, error: "تعذر تحديث حالة الدفعة: " + (error?.message ?? "خطأ غير معروف") };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "payment_marked_paid",
    entityType: "payments",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/payments");
  return { success: true, data };
}

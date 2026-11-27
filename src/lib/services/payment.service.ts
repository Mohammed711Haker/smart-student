import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Payment } from "@/types";

export async function getStudentPayments(studentId: string): Promise<Payment[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("student_id", studentId)
    .order("due_date", { ascending: true, nullsFirst: false });

  if (error) {
    console.error("[payment.service] getStudentPayments failed:", error.message);
    return [];
  }

  return data ?? [];
}

export interface PaymentSummary {
  totalDue: number;
  totalPaid: number;
  totalOutstanding: number;
}

export function summarizePayments(payments: Payment[]): PaymentSummary {
  return payments.reduce(
    (acc, p) => {
      acc.totalDue += p.amount;
      if (p.status === "paid") acc.totalPaid += p.amount;
      if (p.status === "pending" || p.status === "overdue") acc.totalOutstanding += p.amount;
      return acc;
    },
    { totalDue: 0, totalPaid: 0, totalOutstanding: 0 }
  );
}

/** Staff: list payments for a given student (e.g. on the admin student detail page). */
export async function getPaymentsForStudent(studentId: string): Promise<Payment[]> {
  return getStudentPayments(studentId);
}

export async function recordPayment(params: {
  universityId: string;
  studentId: string;
  semesterId: string | null;
  description: string;
  amount: number;
  currency: string;
  dueDate: string | null;
  status: Payment["status"];
}) {
  const supabase = await createSupabaseServerClient();
  return supabase
    .from("payments")
    .insert({
      university_id: params.universityId,
      student_id: params.studentId,
      semester_id: params.semesterId,
      description: params.description,
      amount: params.amount,
      currency: params.currency,
      due_date: params.dueDate,
      status: params.status,
    })
    .select()
    .single();
}

export async function markPaymentPaid(paymentId: string, paidDate: string) {
  const supabase = await createSupabaseServerClient();
  return supabase
    .from("payments")
    .update({ status: "paid", paid_date: paidDate })
    .eq("id", paymentId)
    .select()
    .single();
}

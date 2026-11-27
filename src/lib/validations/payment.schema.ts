import { z } from "zod";

export const paymentStatusEnum = z.enum(["paid", "pending", "overdue", "cancelled", "refunded"]);

export const createPaymentSchema = z.object({
  university_id: z.string().uuid(),
  student_id: z.string().uuid(),
  semester_id: z.string().uuid().optional(),
  description: z.string().min(2, "وصف الدفعة مطلوب"),
  amount: z.number().positive("المبلغ يجب أن يكون أكبر من صفر"),
  currency: z.string().default("YER"),
  due_date: z.string().optional(),
  status: paymentStatusEnum.default("pending"),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

export const markPaidSchema = z.object({
  payment_id: z.string().uuid(),
  paid_date: z.string(),
});

export type MarkPaidInput = z.infer<typeof markPaidSchema>;

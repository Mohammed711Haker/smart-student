"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole, getCurrentActor } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import {
  createStudentSchema,
  updateStudentSchema,
  updateOwnProfileSchema,
  type CreateStudentInput,
  type UpdateStudentInput,
  type UpdateOwnProfileInput,
} from "@/lib/validations/student.schema";
import type { ActionResult, Student } from "@/types";

/**
 * Server actions are the ONLY way client code mutates data in this
 * app. Every action here:
 *   1. Re-validates input with the same Zod schema the form used
 *      (never trust client-side validation alone).
 *   2. Authorizes via requireRole()/getCurrentActor() — a second,
 *      explicit check in addition to RLS, so the error message
 *      shown to the user is clear and the audit log is rich.
 *   3. Performs the write through the RLS-respecting server client
 *      (not the admin client) so RLS remains the ultimate enforcer.
 *   4. Writes an audit log entry on success.
 *   5. Calls revalidatePath() for any UI that depends on the data.
 */

export async function createStudent(input: CreateStudentInput): Promise<ActionResult<Student>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = createStudentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("students")
    .insert(parsed.data)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "رقم القيد أو البريد الإلكتروني مستخدم بالفعل" };
    }
    return { success: false, error: "تعذر إنشاء الطالب: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "student_created",
    entityType: "students",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/students");
  return { success: true, data };
}

export async function updateStudent(input: UpdateStudentInput): Promise<ActionResult<Student>> {
  const actor = await requireRole("student_affairs", "admin");

  const parsed = updateStudentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { id, ...updates } = parsed.data;
  const supabase = await createSupabaseServerClient();

  const { data: before } = await supabase.from("students").select("*").eq("id", id).single();

  const { data, error } = await supabase
    .from("students")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, error: "تعذر تحديث بيانات الطالب: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "student_updated",
    entityType: "students",
    entityId: data.id,
    beforeData: before ?? null,
    afterData: data,
  });

  revalidatePath("/admin/students");
  revalidatePath(`/admin/students/${id}`);
  return { success: true, data };
}

/** Admin-only: deleting a student is irreversible and audited explicitly. */
export async function deleteStudent(studentId: string): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const { data: before } = await supabase.from("students").select("*").eq("id", studentId).single();

  const { error } = await supabase.from("students").delete().eq("id", studentId);

  if (error) {
    return { success: false, error: "تعذر حذف الطالب: " + error.message };
  }

  await writeAuditLog({
    universityId: before?.university_id ?? null,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "student_deleted",
    entityType: "students",
    entityId: studentId,
    beforeData: before ?? null,
  });

  revalidatePath("/admin/students");
  return { success: true, data: undefined };
}

/**
 * Self-service profile update — a student can only ever change the
 * narrow set of fields in updateOwnProfileSchema (phone, address,
 * profile photo). The RLS policy "students_update_own_limited"
 * permits this row's update generally, so this schema-level
 * allow-list is what actually prevents a student editing their own
 * GPA, status, or department.
 */
export async function updateOwnProfile(input: UpdateOwnProfileInput): Promise<ActionResult<Student>> {
  const actor = await getCurrentActor();
  if (actor.role !== "student") {
    return { success: false, error: "هذا الإجراء متاح للطلاب فقط" };
  }

  const parsed = updateOwnProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("students")
    .update(parsed.data)
    .eq("clerk_user_id", actor.clerkUserId)
    .select()
    .single();

  if (error) {
    return { success: false, error: "تعذر تحديث الملف الشخصي: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "student_self_profile_updated",
    entityType: "students",
    entityId: data.id,
    afterData: parsed.data,
  });

  revalidatePath("/profile");
  return { success: true, data };
}

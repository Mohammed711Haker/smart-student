"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import {
  createInstructorSchema,
  updateInstructorSchema,
  type CreateInstructorInput,
  type UpdateInstructorInput,
} from "@/lib/validations/academic.schema";
import type { ActionResult, Instructor } from "@/types";

export async function createInstructor(input: CreateInstructorInput): Promise<ActionResult<Instructor>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = createInstructorSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("instructors").insert(parsed.data).select().single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "البريد الإلكتروني مستخدم بالفعل" };
    }
    return { success: false, error: "تعذر إنشاء المدرس: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "instructor_created",
    entityType: "instructors",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/instructors");
  return { success: true, data };
}

export async function updateInstructor(input: UpdateInstructorInput): Promise<ActionResult<Instructor>> {
  const actor = await requireRole("student_affairs", "admin");
  const parsed = updateInstructorSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { id, ...updates } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("instructors").update(updates).eq("id", id).select().single();

  if (error) {
    return { success: false, error: "تعذر تحديث بيانات المدرس: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "instructor_updated",
    entityType: "instructors",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/instructors");
  return { success: true, data };
}

export async function deleteInstructor(instructorId: string): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const { data: before } = await supabase.from("instructors").select("*").eq("id", instructorId).single();
  const { error } = await supabase.from("instructors").delete().eq("id", instructorId);

  if (error) {
    return { success: false, error: "تعذر حذف المدرس. تأكد من عدم وجود جداول مرتبطة به." };
  }

  await writeAuditLog({
    universityId: before?.university_id ?? null,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "instructor_deleted",
    entityType: "instructors",
    entityId: instructorId,
    beforeData: before ?? null,
  });

  revalidatePath("/admin/instructors");
  return { success: true, data: undefined };
}

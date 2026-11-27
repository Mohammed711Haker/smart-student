"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import {
  createFacultySchema,
  updateFacultySchema,
  type CreateFacultyInput,
  type UpdateFacultyInput,
} from "@/lib/validations/academic.schema";
import type { ActionResult, Faculty } from "@/types";

export async function createFaculty(input: CreateFacultyInput): Promise<ActionResult<Faculty>> {
  const actor = await requireRole("admin");
  const parsed = createFacultySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("faculties").insert(parsed.data).select().single();

  if (error) {
    return { success: false, error: "تعذر إنشاء الكلية: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "faculty_created",
    entityType: "faculties",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/faculties");
  return { success: true, data };
}

export async function updateFaculty(input: UpdateFacultyInput): Promise<ActionResult<Faculty>> {
  const actor = await requireRole("admin");
  const parsed = updateFacultySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { id, ...updates } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("faculties").update(updates).eq("id", id).select().single();

  if (error) {
    return { success: false, error: "تعذر تحديث الكلية: " + error.message };
  }

  await writeAuditLog({
    universityId: data.university_id,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "faculty_updated",
    entityType: "faculties",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/faculties");
  return { success: true, data };
}

export async function deleteFaculty(facultyId: string): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const { data: before } = await supabase.from("faculties").select("*").eq("id", facultyId).single();
  const { error } = await supabase.from("faculties").delete().eq("id", facultyId);

  if (error) {
    return { success: false, error: "تعذر حذف الكلية. تأكد من عدم وجود أقسام أو طلاب مرتبطين بها." };
  }

  await writeAuditLog({
    universityId: before?.university_id ?? null,
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "faculty_deleted",
    entityType: "faculties",
    entityId: facultyId,
    beforeData: before ?? null,
  });

  revalidatePath("/admin/faculties");
  return { success: true, data: undefined };
}

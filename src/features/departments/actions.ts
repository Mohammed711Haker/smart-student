"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/clerk/current-actor";
import { writeAuditLog } from "@/lib/services/audit.service";
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  type CreateDepartmentInput,
  type UpdateDepartmentInput,
} from "@/lib/validations/academic.schema";
import type { ActionResult, Department } from "@/types";

export async function createDepartment(input: CreateDepartmentInput): Promise<ActionResult<Department>> {
  const actor = await requireRole("admin");
  const parsed = createDepartmentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("departments").insert(parsed.data).select().single();

  if (error) {
    return { success: false, error: "تعذر إنشاء القسم: " + error.message };
  }

  await writeAuditLog({
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "department_created",
    entityType: "departments",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/departments");
  return { success: true, data };
}

export async function updateDepartment(input: UpdateDepartmentInput): Promise<ActionResult<Department>> {
  const actor = await requireRole("admin");
  const parsed = updateDepartmentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صحيحة", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { id, ...updates } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("departments").update(updates).eq("id", id).select().single();

  if (error) {
    return { success: false, error: "تعذر تحديث القسم: " + error.message };
  }

  await writeAuditLog({
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "department_updated",
    entityType: "departments",
    entityId: data.id,
    afterData: data,
  });

  revalidatePath("/admin/departments");
  return { success: true, data };
}

export async function deleteDepartment(departmentId: string): Promise<ActionResult> {
  const actor = await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const { data: before } = await supabase.from("departments").select("*").eq("id", departmentId).single();
  const { error } = await supabase.from("departments").delete().eq("id", departmentId);

  if (error) {
    return { success: false, error: "تعذر حذف القسم. تأكد من عدم وجود طلاب أو مقررات مرتبطة به." };
  }

  await writeAuditLog({
    actorClerkUserId: actor.clerkUserId,
    actorRole: actor.role,
    action: "department_deleted",
    entityType: "departments",
    entityId: departmentId,
    beforeData: before ?? null,
  });

  revalidatePath("/admin/departments");
  return { success: true, data: undefined };
}

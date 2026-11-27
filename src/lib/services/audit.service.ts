import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AppRole } from "@/types/database.types";

export interface WriteAuditLogParams {
  universityId?: string | null;
  actorClerkUserId?: string | null;
  actorName?: string | null;
  actorRole?: AppRole | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  beforeData?: Record<string, unknown> | null;
  afterData?: Record<string, unknown> | null;
}

/**
 * Writes a single audit log entry. Always uses the service-role
 * client because audit_logs intentionally has no client-facing insert
 * policy (see migration 008) — every write must be initiated from
 * trusted server code, never directly from a student/staff session.
 *
 * Call this from the END of a server action, after the underlying
 * mutation succeeds, so a failed audit write never blocks the actual
 * operation but a failed operation never produces a misleading log.
 */
export async function writeAuditLog(params: WriteAuditLogParams): Promise<void> {
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.from("audit_logs").insert({
    university_id: params.universityId ?? null,
    actor_clerk_user_id: params.actorClerkUserId ?? null,
    actor_name: params.actorName ?? null,
    actor_role: params.actorRole ?? null,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    before_data: params.beforeData ?? null,
    after_data: params.afterData ?? null,
  });

  if (error) {
    // Intentionally non-throwing: an audit log failure should never
    // roll back or mask the success of the actual user-facing action.
    console.error("[audit_log] failed to write entry:", error.message, params);
  }
}

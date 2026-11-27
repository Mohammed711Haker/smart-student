import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminDashboardStats, AuditLog } from "@/types";

export async function getAdminDashboardStats(universityId: string): Promise<AdminDashboardStats | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("admin_dashboard_stats")
    .select("*")
    .eq("university_id", universityId)
    .maybeSingle();

  if (error) {
    console.error("[dashboard.service] getAdminDashboardStats failed:", error.message);
    return null;
  }

  return data;
}

export async function getRecentAuditLogs(universityId: string, limit = 10): Promise<AuditLog[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .eq("university_id", universityId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[dashboard.service] getRecentAuditLogs failed:", error.message);
    return [];
  }

  return data ?? [];
}

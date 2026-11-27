import "server-only";

import { redirect } from "next/navigation";
import { getCurrentActorOrNull, type CurrentActor } from "@/lib/clerk/current-actor";
import type { AppRole } from "@/types/database.types";

/**
 * Guards every page under /admin. Both admin and student_affairs may
 * enter — page-level checks (e.g. "delete" buttons, /admin/settings,
 * /admin/logs) further restrict to admin-only where the spec requires
 * it. This mirrors (and backs up) the route matching already done in
 * src/middleware.ts; the middleware keeps unauthenticated/wrong-role
 * users from ever reaching the page at all, this is the defense used
 * inside Server Components for data-fetching decisions.
 */
export async function requireStaffActor(allowed: AppRole[] = ["admin", "student_affairs"]): Promise<CurrentActor> {
  const actor = await getCurrentActorOrNull();

  if (!actor || !allowed.includes(actor.role)) {
    redirect("/");
  }

  return actor;
}

export async function requireAdminActor(): Promise<CurrentActor> {
  return requireStaffActor(["admin"]);
}

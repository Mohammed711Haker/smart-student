import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import type { AppRole } from "@/types/database.types";

export interface CurrentActor {
  clerkUserId: string;
  role: AppRole;
  universityId: string | null;
}

/**
 * Reads the signed-in user's id + role from Clerk's session claims
 * (publicMetadata.role, set by the Clerk webhook handler when a
 * students row is provisioned — see api/webhooks/clerk/route.ts).
 *
 * Throws if there is no signed-in user. Use getCurrentActorOrNull()
 * for routes/components that need to handle the signed-out case
 * themselves.
 */
export async function getCurrentActor(): Promise<CurrentActor> {
  const actor = await getCurrentActorOrNull();
  if (!actor) {
    throw new Error("UNAUTHENTICATED: no signed-in user found");
  }
  return actor;
}

export async function getCurrentActorOrNull(): Promise<CurrentActor | null> {
  const { userId, sessionClaims } = await auth();
  if (!userId) return null;

  const publicMetadata = sessionClaims?.publicMetadata as
    | { role?: AppRole; university_id?: string }
    | undefined;

  return {
    clerkUserId: userId,
    role: publicMetadata?.role ?? "student",
    universityId: publicMetadata?.university_id ?? null,
  };
}

export async function requireRole(...allowed: AppRole[]): Promise<CurrentActor> {
  const actor = await getCurrentActor();
  if (!allowed.includes(actor.role)) {
    throw new Error(`FORBIDDEN: role "${actor.role}" is not in [${allowed.join(", ")}]`);
  }
  return actor;
}

/** Convenience: full Clerk user object (name, email, image) for display purposes. */
export async function getCurrentClerkUser() {
  return currentUser();
}

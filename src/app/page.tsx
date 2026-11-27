import { redirect } from "next/navigation";
import { getCurrentActorOrNull } from "@/lib/clerk/current-actor";

/**
 * Role-based entry router. This file intentionally contains no UI —
 * the actual student home page lives at src/app/(student)/page.tsx
 * (the existing approved prototype) and is left untouched, as are
 * the admin/staff dashboards once built. This route's only job is
 * deciding which one a signed-in user lands on.
 */
export default async function RootPage() {
  const actor = await getCurrentActorOrNull();

  if (!actor) {
    redirect("/sign-in");
  }

  switch (actor.role) {
    case "admin":
      redirect("/admin");
    case "student_affairs":
      redirect("/staff");
    case "student":
    default:
      redirect("/home");
  }
}

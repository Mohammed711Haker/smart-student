import { requireStudentProfile } from "@/lib/auth/require-student-profile";

/**
 * For student pages that intentionally render full-screen without the
 * bottom tab bar — currently just the electronic student card. Kept
 * as a separate route group instead of a flag on the main student
 * layout because Server Components can't read the current pathname
 * to conditionally hide the nav.
 */
export default async function StudentFullscreenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireStudentProfile();
  return <div className="min-h-screen max-w-md mx-auto">{children}</div>;
}

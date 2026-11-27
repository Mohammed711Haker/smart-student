import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getUniversityById } from "@/lib/services/reference.service";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireStaffActor();
  const university = actor.universityId ? await getUniversityById(actor.universityId) : null;
  const universityName = university?.name ?? "الجامعة الذكية";

  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">
      <AdminSidebar role={actor.role} universityName={universityName} />
      <div className="flex-1 min-w-0">
        <AdminMobileNav role={actor.role} />
        <main className="p-4 md:p-6 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}

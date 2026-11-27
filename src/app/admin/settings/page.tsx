import { requireAdminActor } from "@/lib/auth/require-staff-actor";
import { getUniversityById, getSemesters } from "@/lib/services/reference.service";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { UniversitySettingsForm } from "@/components/admin/forms/university-settings-form";
import { SemesterManager } from "@/components/admin/semester-manager";
import { Settings } from "lucide-react";

export const metadata = { title: "الإعدادات | لوحة التحكم" };

export default async function AdminSettingsPage() {
  const actor = await requireAdminActor();
  if (!actor.universityId) return <EmptyState icon={Settings} title="لم يتم ربط حسابك بجامعة بعد" />;

  const [university, semesters] = await Promise.all([
    getUniversityById(actor.universityId),
    getSemesters(actor.universityId),
  ]);

  if (!university) return <EmptyState title="لم يتم العثور على بيانات الجامعة" />;

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-gray-800">الإعدادات</h1>
        <p className="text-sm text-gray-500 mt-0.5">إعدادات الجامعة والفصول الدراسية</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-gray-700">معلومات الجامعة</h2>
        <Card className="p-5">
          <UniversitySettingsForm university={university} />
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-gray-700">الفصول الدراسية</h2>
        <SemesterManager universityId={actor.universityId} semesters={semesters} />
      </section>
    </div>
  );
}

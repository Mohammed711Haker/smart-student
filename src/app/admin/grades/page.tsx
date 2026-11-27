import { Suspense } from "react";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getCurrentSemester, getFaculties, getDepartments } from "@/lib/services/reference.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { GradesManager } from "@/components/admin/grades-manager";
import { LineChart } from "lucide-react";

export const metadata = { title: "الدرجات | لوحة التحكم" };

export default async function AdminGradesPage() {
  const actor = await requireStaffActor();
  if (!actor.universityId) return <EmptyState title="لم يتم ربط حسابك بجامعة بعد" />;

  const currentSemester = await getCurrentSemester(actor.universityId);
  if (!currentSemester) return <EmptyState icon={LineChart} title="لا يوجد فصل دراسي نشط" />;

  const supabase = await createSupabaseServerClient();
  const { data: courses } = await supabase
    .from("courses")
    .select("id,name,code")
    .eq("university_id", actor.universityId)
    .eq("is_active", true)
    .order("code");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">الدرجات</h1>
        <p className="text-sm text-gray-500 mt-0.5">{currentSemester.name}</p>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <GradesManager
          universityId={actor.universityId}
          semesterId={currentSemester.id}
          courses={courses ?? []}
        />
      </Suspense>
    </div>
  );
}

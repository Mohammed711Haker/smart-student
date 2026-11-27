import { requireStudentProfile } from "@/lib/auth/require-student-profile";
import { PageHeader } from "@/components/student/page-header";
import { EditProfileForm } from "@/components/student/edit-profile-form";

export const metadata = { title: "تعديل الملف الشخصي | الطالب الذكي" };

export default async function EditProfilePage() {
  const profile = await requireStudentProfile();

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="تعديل الملف الشخصي" backHref="/profile" />
      <EditProfileForm initialPhone={profile.phone ?? ""} initialAddress={profile.address ?? ""} />
    </div>
  );
}

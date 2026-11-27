import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { IdCard, UserCircle, KeyRound, LogOut, ChevronLeft } from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { SignOutButton } from "@/components/student/sign-out-button";
import { ProfileImageUpload } from "@/components/student/profile-image-upload";
import { levelOrdinalAr } from "@/lib/utils/format";

export const metadata = { title: "حسابي | الطالب الذكي" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<ListRowsSkeleton rows={5} />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  return (
    <div>
      <div className="bg-green-800 px-4 pt-5 pb-8 text-center text-white">
        <div className="flex justify-center mb-2.5">
          <ProfileImageUpload
            studentId={profile.id}
            currentImageUrl={profile.profile_image_url}
            studentName={profile.full_name}
          />
        </div>
        <div className="text-base font-bold">{profile.full_name}</div>
        <div className="text-xs opacity-70 mt-0.5">{profile.student_number}</div>
      </div>

      <div className="mx-3.5 -mt-4 bg-white rounded-app border border-gray-200 shadow-soft p-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <InfoItem label="رقم القيد" value={profile.student_number} />
          <InfoItem label="الكلية" value={profile.faculty.name} />
          <InfoItem label="القسم" value={profile.department.name} />
          <InfoItem label="المستوى" value={levelOrdinalAr(profile.academic_level.level_order)} />
        </div>
      </div>

      <div className="mx-3.5 mt-3.5">
        <div className="text-xs font-semibold text-gray-400 px-1 pb-2">الحساب</div>
        <div className="bg-white rounded-app border border-gray-200 overflow-hidden">
          <MenuRow href="/card" icon={IdCard} label="البطاقة الجامعية" tone="green" />
          <MenuRow href="/profile/edit" icon={UserCircle} label="الملف الشخصي" tone="green" />
          <MenuRow href="/profile/change-password" icon={KeyRound} label="تغيير كلمة المرور" tone="blue" />
          <SignOutRow />
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-[10px] text-gray-400 block">{label}</label>
      <span className="text-[13px] font-semibold text-gray-800">{value}</span>
    </div>
  );
}

function MenuRow({
  href,
  icon: Icon,
  label,
  tone,
}: {
  href: string;
  icon: typeof IdCard;
  label: string;
  tone: "green" | "blue";
}) {
  const iconBg = tone === "green" ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600";
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 last:border-b-0"
    >
      <span className={`w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="flex-1 text-sm font-semibold text-gray-800">{label}</span>
      <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
    </Link>
  );
}

function SignOutRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0 bg-red-50 text-red-600">
        <LogOut className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="flex-1">
        <SignOutButton />
      </span>
      <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
    </div>
  );
}

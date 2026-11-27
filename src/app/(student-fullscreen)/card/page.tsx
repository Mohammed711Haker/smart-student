import { Suspense } from "react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { PageHeader } from "@/components/student/page-header";
import { ListRowsSkeleton } from "@/components/shared/skeletons";
import { generateQrCodeDataUrl, buildCardVerificationUrl } from "@/lib/utils/qr-code";
import { levelOrdinalAr } from "@/lib/utils/format";

export const metadata = { title: "البطاقة الجامعية | الطالب الذكي" };

export default function StudentCardPage() {
  return (
    <div className="flex flex-col min-h-screen bg-green-900">
      <PageHeader title="البطاقة الجامعية" backHref="/profile" />
      <Suspense fallback={<ListRowsSkeleton rows={1} />}>
        <CardContent />
      </Suspense>
    </div>
  );
}

async function CardContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) return null;

  const verificationUrl = buildCardVerificationUrl(profile.id);
  const qrDataUrl = await generateQrCodeDataUrl(verificationUrl);
  const initial = profile.full_name.trim().charAt(0);
  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + 1);

  return (
    <div className="flex-1">
      <p className="text-center text-white/50 text-[11px] py-2.5">
        البطاقة صالحة للاستخدام داخل الحرم الجامعي
      </p>

      <div className="mx-4 bg-white rounded-[20px] overflow-hidden shadow-2xl">
        <div className="bg-green-800 px-4 pt-5 pb-4 text-center">
          <div className="w-14 h-14 rounded-full bg-gold mx-auto mb-2 flex items-center justify-center text-xl font-extrabold text-green-900">
            {profile.university.name.trim().charAt(0)}
          </div>
          <div className="text-white text-[13px] font-bold">{profile.university.name}</div>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-[70px] h-[85px] rounded-[10px] bg-green-50 border-2 border-green-100 flex items-center justify-center text-2xl font-bold text-green-700 overflow-hidden flex-shrink-0">
              {profile.profile_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.profile_image_url}
                  alt={profile.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                initial
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-bold text-green-900 leading-tight">
                {profile.full_name}
              </div>
              <CardField label="رقم القيد" value={profile.student_number} />
              <CardField label="الكلية" value={profile.faculty.name} />
            </div>
          </div>

          <div className="h-px bg-gray-100 my-3" />

          <div className="grid grid-cols-2 gap-2.5 mb-3">
            <CardField label="القسم" value={profile.department.name} />
            <CardField label="المستوى" value={levelOrdinalAr(profile.academic_level.level_order)} />
            <CardField label="السنة الأكاديمية" value={`${profile.enrollment_year} / ${profile.enrollment_year + 1}`} />
            <CardField
              label="الحالة"
              value={profile.status === "active" ? "نشط" : profile.status}
              valueClass="text-green-600 font-bold"
            />
          </div>

          <div className="h-px bg-gray-100 my-3" />

          <div className="w-[90px] h-[90px] rounded-[10px] bg-gray-50 mx-auto flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="رمز التحقق" className="w-full h-full object-contain" />
          </div>
          <p className="text-[10px] text-gray-400 text-center mt-2">امسح الرمز للتحقق من الهوية</p>
        </div>

        <div className="bg-green-700 py-2 text-center">
          <span className="text-[10px] text-white/80 font-semibold">
            صالحة حتى: {validUntil.toLocaleDateString("ar-EG", { year: "numeric", month: "long" })}
          </span>
        </div>
      </div>
    </div>
  );
}

function CardField({
  label,
  value,
  valueClass = "text-gray-800 font-semibold",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="mt-1.5">
      <label className="text-[9px] text-gray-400 font-semibold uppercase tracking-wide block">
        {label}
      </label>
      <span className={`text-[12px] ${valueClass}`}>{value}</span>
    </div>
  );
}

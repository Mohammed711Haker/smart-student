import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ClipboardCheck,
  LineChart,
  UserCheck,
  Wallet,
  IdCard,
  Sparkles,
  GraduationCap as GradCapIcon,
  ShoppingBag,
  FileText,
  Library,
  Award,
} from "lucide-react";
import { getCurrentActor } from "@/lib/clerk/current-actor";
import { getStudentProfileByClerkId } from "@/lib/services/student.service";
import { getFeaturedAnnouncement } from "@/lib/services/announcement.service";
import { HomeSkeleton } from "@/components/shared/skeletons";
import { formatGpa, levelOrdinalAr } from "@/lib/utils/format";

export const metadata = { title: "الرئيسية | الطالب الذكي" };

const MAIN_SERVICES = [
  { href: "/schedule", label: "الجدول الدراسي", icon: CalendarDays },
  { href: "/exams", label: "الاختبارات", icon: ClipboardCheck },
  { href: "/grades", label: "النتائج", icon: LineChart },
  { href: "/attendance", label: "الحضور", icon: UserCheck },
  { href: "/payments", label: "الرسوم", icon: Wallet },
  { href: "/card", label: "البطاقة", icon: IdCard },
] as const;

const FUTURE_SERVICES = [
  { label: "المساعد الذكي", icon: Sparkles },
  { label: "خطة التخرج", icon: GradCapIcon },
  { label: "السوق", icon: ShoppingBag },
  { label: "المكتبة الرقمية", icon: Library },
  { label: "طلب وثائق", icon: FileText },
  { label: "المنح الدراسية", icon: Award },
] as const;

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const actor = await getCurrentActor();
  const profile = await getStudentProfileByClerkId(actor.clerkUserId);
  if (!profile) { redirect("/setup-required"); }

  const announcement = await getFeaturedAnnouncement(profile.university_id);
  const initial = profile.full_name.trim().charAt(0);

  return (
    <div>
      <div className="bg-green-800 px-4 pt-3.5 pb-4">
        <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 backdrop-blur">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-gold border-2 border-white/40 flex items-center justify-center text-lg font-bold text-green-900 overflow-hidden flex-shrink-0">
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
            <div>
              <div className="text-white/75 text-[11px]">مرحباً بك 👋</div>
              <div className="text-white text-sm font-bold leading-tight">{profile.full_name}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <StatItem label="المعدل التراكمي" value={formatGpa(profile.gpa)} />
            <StatItem
              label="حالة القيد"
              value={profile.status === "active" ? "نشط ✓" : profile.status}
              valueClass="text-green-300"
            />
            <StatItem label="الساعات المكتسبة" value={String(profile.total_credits_earned)} />
            <StatItem
              label="المستوى الحالي"
              value={levelOrdinalAr(profile.academic_level.level_order)}
            />
          </div>
        </div>
      </div>

      <div className="bg-gray-50 pb-4">
        {announcement && (
          <div className="mx-3.5 mt-3.5 bg-gradient-to-l from-green-500 to-green-700 rounded-app px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="text-white min-w-0">
              <div className="text-xs opacity-85">إعلان مهم</div>
              <div className="text-sm font-bold truncate">{announcement.title}</div>
            </div>
            <Link
              href="/announcements"
              className="bg-gold text-green-950 text-[11px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap"
            >
              عرض ←
            </Link>
          </div>
        )}

        <h2 className="px-4 pt-4 pb-2.5 text-[15px] font-bold text-green-800">الخدمات الرئيسية</h2>
        <div className="grid grid-cols-3 gap-2.5 px-3.5">
          {MAIN_SERVICES.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="bg-white rounded-2xl border border-gray-200 shadow-soft py-3.5 px-2 flex flex-col items-center gap-2 active:scale-95 transition-transform"
            >
              <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center">
                <Icon className="w-[22px] h-[22px] text-green-700" strokeWidth={2} aria-hidden="true" />
              </div>
              <span className="text-[11px] font-semibold text-gray-800 text-center leading-tight">
                {label}
              </span>
            </Link>
          ))}
        </div>

        <div className="px-4 pt-4 pb-2.5 flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-green-800">خدمات قادمة</h2>
          <span className="text-[11px] bg-gold-light text-amber-900 px-2.5 py-1 rounded-full font-bold">
            قريباً
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 px-3.5">
          {FUTURE_SERVICES.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-gray-200 px-3 py-3 flex items-center gap-2.5 opacity-70"
            >
              <div className="w-9 h-9 rounded-[10px] bg-gray-100 flex items-center justify-center flex-shrink-0">
                <Icon className="w-[18px] h-[18px] text-gray-400" strokeWidth={2} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-gray-600 truncate">{label}</div>
                <span className="text-[9px] bg-gold-light text-amber-900 px-1.5 py-0.5 rounded-full font-bold inline-block mt-0.5">
                  قريباً
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatItem({
  label,
  value,
  valueClass = "text-white",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-black/15 rounded-[10px] px-2.5 py-2">
      <div className="text-white/60 text-[10px]">{label}</div>
      <div className={`text-[16px] font-bold ${valueClass}`}>{value}</div>
    </div>
  );
}

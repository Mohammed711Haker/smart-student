import Link from "next/link";

export default function SetupRequiredPage() {
  const hasSupabaseUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
  const isRealUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("supabase.co");
  const isDev = process.env.NODE_ENV !== "production";

  const step = !hasSupabaseUrl || !isRealUrl ? "env" : "db";

  return (
    <div className="min-h-screen bg-green-950 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">{step === "env" ? "🔑" : "🗄️"}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-800">
            {step === "env"
              ? "إعدادات .env.local ناقصة"
              : "قاعدة البيانات لم تُهيَّأ بعد"}
          </h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            {step === "env"
              ? "تأكد من أن ملف .env.local يحتوي على مفاتيح Supabase الصحيحة."
              : "سجّلت الدخول بنجاح! تحتاج الآن إلى تشغيل قاعدة البيانات."}
          </p>
        </div>

        {/* Steps */}
        {step === "db" && (
          <div className="space-y-3 mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <p className="text-xs font-bold text-blue-800 mb-3">
                📋 خطوات الإعداد (مرة واحدة فقط):
              </p>
              <ol className="space-y-2">
                {[
                  "افتح Supabase Dashboard → SQL Editor",
                  "الصق محتوى ملف supabase/combined_setup.sql كاملاً",
                  "اضغط Run — سيُنشئ كل الجداول والبيانات",
                  "ارجع للتطبيق وأعد تشغيل npm run dev",
                ].map((text, i) => (
                  <li key={i} className="flex gap-2 text-xs text-blue-700">
                    <span className="font-bold text-blue-400 flex-shrink-0 w-4">{i + 1}.</span>
                    {text}
                  </li>
                ))}
              </ol>
            </div>

            {isDev && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                <p className="text-xs font-bold text-green-800 mb-2">
                  ⚡ بعد تشغيل SQL — ربط الحساب التلقائي:
                </p>
                <p className="text-xs text-green-700 mb-3">
                  بدلاً من إعداد Clerk Webhook (يحتاج ngrok)، استخدم هذا الرابط مرة واحدة لربط حسابك بالطالب التجريبي:
                </p>
                <a
                  href="/api/dev/link-demo-student"
                  className="block w-full bg-green-700 text-white rounded-xl py-2 text-xs font-bold text-center hover:bg-green-600 transition-colors"
                >
                  🔗 ربط حسابي بالطالب التجريبي (التطوير فقط)
                </a>
                <p className="text-[10px] text-green-500 mt-1 text-center">
                  سيربط حسابك بـ: طالب تجريبي
                </p>
              </div>
            )}
          </div>
        )}

        {step === "env" && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
            <p className="text-xs font-bold text-red-700 mb-2">المطلوب في .env.local:</p>
            <div className="space-y-1">
              {[
                "NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co",
                "NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...",
                "SUPABASE_SERVICE_ROLE_KEY=eyJ...",
              ].map((line, i) => (
                <p key={i} className="text-xs text-red-600 font-mono bg-red-100 px-2 py-1 rounded">
                  {line}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          <a
            href={`${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace("https://", "https://supabase.com/dashboard/project/")?.replace(".supabase.co", "")}/sql/new`}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-green-800 text-white rounded-2xl py-3 text-sm font-bold text-center hover:bg-green-700 transition-colors"
          >
            فتح Supabase SQL Editor ↗
          </a>
          <Link
            href="/"
            className="block w-full border border-gray-200 text-gray-600 rounded-2xl py-3 text-sm font-medium text-center hover:bg-gray-50 transition-colors"
          >
            إعادة المحاولة
          </Link>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          راجع <span className="font-mono bg-gray-100 px-1 rounded">SETUP.md</span> للتعليمات الكاملة
        </p>
      </div>
    </div>
  );
}

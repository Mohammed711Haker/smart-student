import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-green-950 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center">
        <div className="text-6xl font-extrabold text-green-800 mb-2">404</div>
        <h1 className="text-xl font-bold text-gray-800 mb-2">الصفحة غير موجودة</h1>
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          الرابط الذي طلبته غير موجود أو تم نقله إلى مكان آخر.
        </p>
        <Link
          href="/"
          className="block w-full bg-green-800 text-white rounded-2xl py-3 text-sm font-bold hover:bg-green-700 transition-colors"
        >
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}

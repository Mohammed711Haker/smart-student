"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error.message);
  }, [error]);

  const isSetupError =
    error.message?.includes("SUPABASE_NOT_CONFIGURED") ||
    error.message?.includes("student.service") ||
    error.message?.includes("relation") || // postgres: table doesn't exist
    error.message?.includes("does not exist");

  return (
    <html lang="ar" dir="rtl">
      <body>
        <div className="min-h-screen bg-green-950 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
            <div className="text-5xl mb-4">{isSetupError ? "⚙️" : "⚠️"}</div>
            <h1 className="text-xl font-bold text-gray-800 mb-2">
              {isSetupError ? "يتطلب إعداد قاعدة البيانات" : "حدث خطأ غير متوقع"}
            </h1>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              {isSetupError
                ? "قاعدة البيانات غير مُهيَّأة بعد. شغّل الـ migrations في Supabase ثم حاول مجدداً."
                : error.message || "تعذر تحميل الصفحة. يرجى المحاولة مرة أخرى."}
            </p>
            <div className="space-y-2">
              {isSetupError ? (
                <Link
                  href="/setup-required"
                  className="block w-full bg-green-800 text-white rounded-2xl py-3 text-sm font-bold hover:bg-green-700 transition-colors"
                >
                  عرض تعليمات الإعداد
                </Link>
              ) : (
                <button
                  onClick={reset}
                  className="block w-full bg-green-800 text-white rounded-2xl py-3 text-sm font-bold hover:bg-green-700 transition-colors"
                >
                  إعادة المحاولة
                </button>
              )}
              <Link
                href="/sign-in"
                className="block w-full border border-gray-200 text-gray-600 rounded-2xl py-3 text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                العودة لتسجيل الدخول
              </Link>
            </div>
            {error.digest && (
              <p className="mt-4 text-xs text-gray-300 font-mono">
                Error ID: {error.digest}
              </p>
            )}
          </div>
        </div>
      </body>
    </html>
  );
}

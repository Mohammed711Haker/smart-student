#!/usr/bin/env node
/**
 * Smart Student — Supabase Setup Script
 * 
 * يُشغَّل مرة واحدة بعد إنشاء مشروع Supabase جديد.
 * يطبّق جميع الـ migrations ثم بيانات التجربة.
 * 
 * الاستخدام:
 *   node scripts/setup-supabase.js
 * 
 * المتطلبات:
 *   - ملف .env.local محتوٍ على NEXT_PUBLIC_SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY
 *   - supabase CLI مُثبَّت: npm install -g supabase
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// Load env
require("dotenv").config({ path: ".env.local" });

const projectId = process.env.SUPABASE_PROJECT_ID;
if (!projectId) {
  console.error("❌ SUPABASE_PROJECT_ID مفقود في .env.local");
  process.exit(1);
}

console.log("🚀 بدء إعداد Smart Student على Supabase...\n");

try {
  // Link project
  console.log("📎 ربط المشروع بـ Supabase...");
  execSync(`npx supabase link --project-ref ${projectId}`, { stdio: "inherit" });

  // Push migrations
  console.log("\n📦 تطبيق الـ migrations...");
  execSync("npx supabase db push", { stdio: "inherit" });

  // Apply seed data
  console.log("\n🌱 إضافة بيانات التجربة...");
  const seedPath = path.join(__dirname, "../supabase/seed/seed.sql");
  if (fs.existsSync(seedPath)) {
    execSync(`npx supabase db execute --file ${seedPath}`, { stdio: "inherit" });
    console.log("✅ تم تطبيق بيانات التجربة");
  } else {
    console.log("⚠️  ملف seed.sql غير موجود، تم التخطي");
  }

  console.log("\n✅ اكتمل الإعداد بنجاح!\n");
  console.log("الخطوات التالية:");
  console.log("1. اذهب إلى Clerk Dashboard → JWT Templates → أنشئ template باسم 'supabase'");
  console.log("2. اذهب إلى Supabase Dashboard → Authentication → Add provider → Clerk");
  console.log("3. اذهب إلى Clerk Dashboard → Webhooks → أضف endpoint للـ Clerk webhook");
  console.log("4. شغّل التطبيق: npm run dev\n");

} catch (error) {
  console.error("\n❌ فشل الإعداد:", error.message);
  console.log("\nتأكد من:");
  console.log("- تثبيت Supabase CLI: npm install -g supabase");
  console.log("- تسجيل الدخول: npx supabase login");
  console.log("- صحة SUPABASE_PROJECT_ID في .env.local");
  process.exit(1);
}

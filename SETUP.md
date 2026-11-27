# 🚀 دليل تشغيل Smart Student

## المتطلبات
- Node.js 20+ → تحقق: `node --version`
- حساب على [supabase.com](https://supabase.com) (مجاني)
- حساب على [clerk.com](https://clerk.com) (مجاني)

---

## الخطوة 1 — تثبيت الحزم

```bash
cd smart-student
npm install
```

---

## الخطوة 2 — إعداد Supabase

1. افتح [supabase.com](https://supabase.com) → **New Project**
2. من **Settings → API** انسخ:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** (اضغط Reveal) → `SUPABASE_SERVICE_ROLE_KEY`
3. من **Settings → General** انسخ **Reference ID** → `SUPABASE_PROJECT_ID`

### تشغيل قاعدة البيانات (خطوة واحدة فقط)
1. افتح **SQL Editor** في Supabase Dashboard
2. انسخ كامل محتوى ملف: **`supabase/combined_setup.sql`**
3. الصق في SQL Editor واضغط **Run**

> هذا الملف يحتوي كل الـ migrations + بيانات التجربة في ملف واحد.

---

## الخطوة 3 — إعداد Clerk

1. افتح [clerk.com](https://clerk.com) → **Create Application**
2. اسم التطبيق: `Smart Student`، فعّل **Email**
3. انسخ **Publishable Key** و **Secret Key**

### JWT Template (مطلوب لربط Clerk بـ Supabase)
1. Clerk Dashboard → **JWT Templates** → **New template**
2. الاسم بالضبط: `supabase`
3. المحتوى:
```json
{
  "public_metadata": "{{user.public_metadata}}"
}
```
4. احفظ

### ربط Clerk بـ Supabase
1. Supabase Dashboard → **Authentication** → **Sign in / up**
2. **Add provider** → **Clerk**
3. الصق **Clerk Frontend API URL** (من Clerk Dashboard → API Keys)
4. احفظ

---

## الخطوة 4 — ملف .env.local

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
CLERK_WEBHOOK_SECRET=whsec_placeholder

NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_PROJECT_ID=xxxxxxxxxxxx

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_UNIVERSITY_SLUG=sanaa-university
```

---

## الخطوة 5 — التشغيل

```bash
npm run dev
```

افتح **http://localhost:3000**

---

## الخطوة 6 — ربط حسابك بالطالب التجريبي

بعد تسجيل الدخول، افتح هذا الرابط مرة واحدة:

```
http://localhost:3000/api/dev/link-demo-student
```

سيربط حسابك بالطالب التجريبي.

ثم افتح **http://localhost:3000** وستكون داخل لوحة الطالب مباشرة ✅

---

## الخطوة 7 — ترقية حسابك إلى Admin

في Supabase SQL Editor:
```sql
-- معرفة university_id
SELECT id, name FROM universities;

-- ترقية المستخدم (استبدل clerk_user_id بالـ ID من Clerk Dashboard)
UPDATE students
SET role = 'admin'
WHERE clerk_user_id = 'user_xxxxxxxxxxxx';
```

ثم في Clerk Dashboard → Users → المستخدم → **Public Metadata**:
```json
{
  "role": "admin",
  "university_id": "UUID-من-supabase"
}
```

ثم افتح **http://localhost:3000/admin** ✅

---

## حل المشاكل الشائعة

| المشكلة | السبب | الحل |
|---------|-------|------|
| صفحة إعداد بعد Login | البيانات لم تُنشأ | شغّل combined_setup.sql |
| "No student records" | seed.sql لم يُشغَّل | مُدمج مع combined_setup.sql |
| خطأ في الـ JWT | JWT template ناقص | أنشئ template "supabase" في Clerk |
| /admin لا يفتح | role ليس admin | حدّث Public Metadata في Clerk |

---

## النشر على Vercel

```bash
npm install -g vercel
vercel
```

أضف متغيرات .env.local في Vercel Dashboard → Project → Environment Variables.

> مهم: أضف Clerk Webhook URL بعد النشر:
> `https://yourapp.vercel.app/api/webhooks/clerk`

-- ============================================================
-- Migration 011: Post-setup verification queries
-- Run these manually in Supabase SQL Editor after applying all
-- migrations and seed data to verify everything is working.
-- ============================================================

-- 1. Verify all tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- 2. Verify RLS is enabled on all tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 3. Verify seed data loaded correctly
SELECT
  u.name AS university,
  COUNT(DISTINCT s.id) AS students,
  COUNT(DISTINCT f.id) AS faculties,
  COUNT(DISTINCT d.id) AS departments,
  COUNT(DISTINCT c.id) AS courses
FROM universities u
LEFT JOIN students s ON s.university_id = u.id
LEFT JOIN faculties f ON f.university_id = u.id
LEFT JOIN departments d ON d.faculty_id = f.id
LEFT JOIN courses c ON c.university_id = u.id
GROUP BY u.name;

-- 4. Verify the helper functions exist
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_type = 'FUNCTION'
  AND routine_name IN ('auth_clerk_user_id', 'auth_role', 'auth_student_id', 'auth_university_id', 'auth_is_staff', 'auth_is_admin');

-- 5. Check current semester
SELECT name, term, academic_year, is_current
FROM semesters
ORDER BY is_current DESC, created_at DESC;

-- 6. Check storage buckets
SELECT id, name, public, file_size_limit
FROM storage.buckets
ORDER BY name;

-- 7. Verify views
SELECT viewname FROM pg_views WHERE schemaname = 'public';

-- ============================================================
-- CLERK JWT TEMPLATE SETUP (do this in Clerk Dashboard)
-- ============================================================
-- 1. Go to: Clerk Dashboard → JWT Templates → New Template
-- 2. Name it exactly: "supabase"
-- 3. Template body:
--    {
--      "public_metadata": "{{user.public_metadata}}"
--    }
-- 4. Sign with RS256 (default)
-- 5. Save
--
-- Then in Supabase Dashboard:
-- Authentication → Sign In / Up → Add provider → Clerk
-- Paste your Clerk Frontend API URL
-- ============================================================

-- 8. After Clerk is configured, test the JWT integration:
-- (Run this while authenticated as a test user)
-- SELECT auth.jwt() ->> 'sub' AS clerk_user_id;
-- SELECT auth_role();

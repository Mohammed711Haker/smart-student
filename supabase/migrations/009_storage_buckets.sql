-- ============================================================
-- Migration 009: Storage buckets
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-images', 'profile-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('announcements', 'announcements', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('activities', 'activities', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('university-assets', 'university-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

-- ----------------------------------------------------------------
-- profile-images
-- Convention: files are stored at {student_id}/{filename}.
-- A student may upload/replace only inside their own folder.
-- ----------------------------------------------------------------
create policy "profile_images_public_read" on storage.objects
  for select using (bucket_id = 'profile-images');

create policy "profile_images_own_folder_write" on storage.objects
  for insert with check (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth_student_id()::text
  );

create policy "profile_images_own_folder_update" on storage.objects
  for update using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth_student_id()::text
  );

create policy "profile_images_staff_write" on storage.objects
  for insert with check (bucket_id = 'profile-images' and auth_is_staff());

create policy "profile_images_staff_manage" on storage.objects
  for update using (bucket_id = 'profile-images' and auth_is_staff());

create policy "profile_images_staff_delete" on storage.objects
  for delete using (bucket_id = 'profile-images' and auth_is_staff());

-- ----------------------------------------------------------------
-- announcements / activities — public read, staff write
-- ----------------------------------------------------------------
create policy "announcements_bucket_public_read" on storage.objects
  for select using (bucket_id = 'announcements');
create policy "announcements_bucket_staff_write" on storage.objects
  for insert with check (bucket_id = 'announcements' and auth_is_staff());
create policy "announcements_bucket_staff_update" on storage.objects
  for update using (bucket_id = 'announcements' and auth_is_staff());
create policy "announcements_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'announcements' and auth_is_staff());

create policy "activities_bucket_public_read" on storage.objects
  for select using (bucket_id = 'activities');
create policy "activities_bucket_staff_write" on storage.objects
  for insert with check (bucket_id = 'activities' and auth_is_staff());
create policy "activities_bucket_staff_update" on storage.objects
  for update using (bucket_id = 'activities' and auth_is_staff());
create policy "activities_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'activities' and auth_is_staff());

-- ----------------------------------------------------------------
-- university-assets — public read, admin-only write (logos, branding)
-- ----------------------------------------------------------------
create policy "university_assets_public_read" on storage.objects
  for select using (bucket_id = 'university-assets');
create policy "university_assets_admin_write" on storage.objects
  for insert with check (bucket_id = 'university-assets' and auth_is_admin());
create policy "university_assets_admin_update" on storage.objects
  for update using (bucket_id = 'university-assets' and auth_is_admin());
create policy "university_assets_admin_delete" on storage.objects
  for delete using (bucket_id = 'university-assets' and auth_is_admin());

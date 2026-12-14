-- MASSIVE RESOURCES: public image bucket with admin-only uploads and management.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resource-images',
  'resource-images',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp','image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view resource images" on storage.objects;
create policy "Public can view resource images"
on storage.objects for select
to public
using (bucket_id = 'resource-images');

drop policy if exists "Admins can upload resource images" on storage.objects;
create policy "Admins can upload resource images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'resource-images'
  and exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  )
);

drop policy if exists "Admins can update resource images" on storage.objects;
create policy "Admins can update resource images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'resource-images'
  and exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  )
)
with check (
  bucket_id = 'resource-images'
  and exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  )
);

drop policy if exists "Admins can delete resource images" on storage.objects;
create policy "Admins can delete resource images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'resource-images'
  and exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  )
);

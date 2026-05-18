-- Meme posts, groups, and post image storage (run after 001_vietnet_feed.sql)

create table if not exists public.groups (
  id text primary key,
  name text not null,
  icon text not null default 'people'
);

insert into public.groups (id, name, icon) values
  ('g-hcm', 'HCMC B2B', 'business'),
  ('g-logistics', 'Logistics & Supply', 'cube'),
  ('g-startup', 'VN Startups', 'rocket')
on conflict (id) do nothing;

alter table public.feed_posts
  add column if not exists post_type text not null default 'inquiry'
    check (post_type in ('meme', 'inquiry', 'general')),
  add column if not exists image_url text,
  add column if not exists overlay_data jsonb,
  add column if not exists caption text,
  add column if not exists group_id text references public.groups (id),
  add column if not exists group_name text,
  add column if not exists group_icon text;

alter table public.feed_posts alter column body drop not null;

update public.feed_posts
set
  post_type = 'inquiry',
  group_id = coalesce(group_id, 'g-hcm'),
  group_name = coalesce(group_name, 'HCMC B2B'),
  group_icon = coalesce(group_icon, 'business')
where post_type is null or group_id is null;

insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;

drop policy if exists "post_images_public_read" on storage.objects;
create policy "post_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'post-images');

drop policy if exists "post_images_insert_all" on storage.objects;
create policy "post_images_insert_all"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'post-images');

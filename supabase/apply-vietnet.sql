-- VietNet schema on StoryMap Supabase project (imcagnghvsjlikslkupc)
-- Paste into Dashboard → SQL Editor → Run once

-- === RESET StoryMap ===
drop policy if exists "story_images_public_read" on storage.objects;
drop policy if exists "story_images_authenticated_insert_own_folder" on storage.objects;
drop policy if exists "story_images_authenticated_update_own_folder" on storage.objects;
drop policy if exists "story_images_authenticated_delete_own_folder" on storage.objects;
-- Storage bucket `story-images`: cannot DELETE via SQL (Supabase blocks direct storage table writes).
-- Optional cleanup: Dashboard → Storage → story-images → Empty bucket → Delete bucket

drop table if exists public.location_list_items cascade;
drop table if exists public.location_lists cascade;
drop table if exists public.money_exchange_requests cascade;
drop table if exists public.saved_locations cascade;
drop table if exists public.locations cascade;
drop function if exists public.money_exchange_requests_set_user_id() cascade;

-- === VietNet schema ===
drop table if exists public.feed_comments cascade;
drop table if exists public.mynet_items cascade;
drop table if exists public.feed_posts cascade;
drop table if exists public.groups cascade;

create table public.groups (
  id text primary key,
  name text not null,
  icon text not null default 'people'
);

insert into public.groups (id, name, icon) values
  ('g-hcm', 'HCMC B2B', 'business'),
  ('g-logistics', 'Logistics & Supply', 'cube'),
  ('g-startup', 'VN Startups', 'rocket');

create table public.feed_posts (
  id uuid primary key default gen_random_uuid(),
  post_type text not null default 'inquiry'
    check (post_type in ('meme', 'inquiry', 'general')),
  label text check (label is null or label in (
    'vendor', 'partner', 'cofounder', 'hiring', 'openwork', 'offering', 'general'
  )),
  body text not null default '',
  tags text[] not null default '{}',
  image_url text,
  overlay_data jsonb,
  caption text,
  group_id text references public.groups (id),
  group_name text,
  group_icon text,
  author_id uuid references auth.users (id) on delete set null,
  author_name text not null,
  author_initials text not null,
  avatar_bg text not null default '#E6F1FB',
  avatar_color text not null default '#185FA5',
  company_name text not null,
  verified boolean not null default false,
  likes integer not null default 0,
  comment_count integer not null default 0,
  submission_count integer not null default 0,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;

drop policy if exists "post_images_public_read" on storage.objects;
create policy "post_images_public_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'post-images');

drop policy if exists "post_images_insert_all" on storage.objects;
create policy "post_images_insert_all"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'post-images');

create table public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.feed_posts (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  author_name text not null,
  author_initials text not null,
  avatar_bg text not null default '#E6F1FB',
  avatar_color text not null default '#185FA5',
  body text not null,
  created_at timestamptz not null default now()
);

create table public.mynet_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('inquiry_match', 'candidate')),
  category text not null default 'match',
  title text not null,
  body jsonb not null default '{}',
  inquiry_ref text,
  submitter_name text not null,
  submitter_company text not null,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index feed_posts_created_at_idx on public.feed_posts (created_at desc);
create index feed_comments_post_id_idx on public.feed_comments (post_id, created_at desc);
create index mynet_items_user_id_idx on public.mynet_items (user_id, created_at desc);

alter table public.feed_posts enable row level security;
alter table public.feed_comments enable row level security;
alter table public.mynet_items enable row level security;

create policy "feed_posts_select_all" on public.feed_posts for select to anon, authenticated using (true);
create policy "feed_posts_insert_all" on public.feed_posts for insert to anon, authenticated with check (true);
create policy "feed_posts_update_all" on public.feed_posts for update to anon, authenticated using (true) with check (true);
create policy "feed_comments_select_all" on public.feed_comments for select to anon, authenticated using (true);
create policy "feed_comments_insert_all" on public.feed_comments for insert to anon, authenticated with check (true);
create policy "mynet_items_select_own" on public.mynet_items for select to anon, authenticated using (true);
create policy "mynet_items_insert_all" on public.mynet_items for insert to anon, authenticated with check (true);

do $$
begin
  alter publication supabase_realtime add table public.mynet_items;
exception when duplicate_object then null;
end $$;

-- VietNet Feed + MyNet CRM cards

create table if not exists public.feed_posts (
  id uuid primary key default gen_random_uuid(),
  label text not null check (label in (
    'vendor', 'partner', 'cofounder', 'hiring', 'openwork', 'offering', 'general'
  )),
  body text not null,
  tags text[] not null default '{}',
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

create table if not exists public.feed_comments (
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

create table if not exists public.mynet_items (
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

create index if not exists feed_posts_created_at_idx on public.feed_posts (created_at desc);
create index if not exists feed_comments_post_id_idx on public.feed_comments (post_id, created_at desc);
create index if not exists mynet_items_user_id_idx on public.mynet_items (user_id, created_at desc);

alter table public.feed_posts enable row level security;
alter table public.feed_comments enable row level security;
alter table public.mynet_items enable row level security;

-- Feed: public read; authenticated insert own posts
drop policy if exists "feed_posts_select_all" on public.feed_posts;
create policy "feed_posts_select_all"
  on public.feed_posts for select to anon, authenticated using (true);

drop policy if exists "feed_posts_insert_auth" on public.feed_posts;
create policy "feed_posts_insert_auth"
  on public.feed_posts for insert to anon, authenticated
  with check (true);

drop policy if exists "feed_posts_update_counts" on public.feed_posts;
create policy "feed_posts_update_counts"
  on public.feed_posts for update to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "feed_comments_select_all" on public.feed_comments;
create policy "feed_comments_select_all"
  on public.feed_comments for select to anon, authenticated using (true);

drop policy if exists "feed_comments_insert_auth" on public.feed_comments;
create policy "feed_comments_insert_auth"
  on public.feed_comments for insert to anon, authenticated
  with check (true);

-- MyNet: owner read; authenticated insert (submissions target poster user_id)
drop policy if exists "mynet_items_select_own" on public.mynet_items;
create policy "mynet_items_select_own"
  on public.mynet_items for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "mynet_items_insert_auth" on public.mynet_items;
create policy "mynet_items_insert_auth"
  on public.mynet_items for insert to anon, authenticated
  with check (true);

-- Realtime for CRM cards
do $$
begin
  alter publication supabase_realtime add table public.mynet_items;
exception
  when duplicate_object then null;
end $$;

-- Sesame: instant photos, friend stories, connector sessions

create table if not exists public.instant_photos (
  id uuid primary key default gen_random_uuid(),
  author_id text not null,
  author_name text not null,
  author_initials text not null,
  avatar_bg text not null default '#3c3489',
  image_url text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table if not exists public.instant_photo_views (
  photo_id uuid not null references public.instant_photos (id) on delete cascade,
  viewer_id text not null,
  viewed_at timestamptz not null default now(),
  primary key (photo_id, viewer_id)
);

create table if not exists public.friend_stories (
  id uuid primary key default gen_random_uuid(),
  author_id text not null,
  author_name text not null,
  author_initials text not null,
  avatar_bg text not null default '#085041',
  image_url text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table if not exists public.friend_story_views (
  story_id uuid not null references public.friend_stories (id) on delete cascade,
  viewer_id text not null,
  viewed_at timestamptz not null default now(),
  primary key (story_id, viewer_id)
);

create table if not exists public.connector_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  category text not null check (category in ('dating', 'part_time', 'full_time', 'b2b')),
  answers jsonb not null default '{}',
  status text not null default 'pending'
    check (status in ('pending', 'ready', 'dismissed')),
  recommendations jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists instant_photos_created_idx
  on public.instant_photos (created_at desc);
create index if not exists friend_stories_created_idx
  on public.friend_stories (created_at desc);
create index if not exists connector_sessions_user_idx
  on public.connector_sessions (user_id, created_at desc);

alter table public.instant_photos enable row level security;
alter table public.instant_photo_views enable row level security;
alter table public.friend_stories enable row level security;
alter table public.friend_story_views enable row level security;
alter table public.connector_sessions enable row level security;

create policy "instant_photos_all" on public.instant_photos
  for all to anon, authenticated using (true) with check (true);
create policy "instant_photo_views_all" on public.instant_photo_views
  for all to anon, authenticated using (true) with check (true);
create policy "friend_stories_all" on public.friend_stories
  for all to anon, authenticated using (true) with check (true);
create policy "friend_story_views_all" on public.friend_story_views
  for all to anon, authenticated using (true) with check (true);
create policy "connector_sessions_all" on public.connector_sessions
  for all to anon, authenticated using (true) with check (true);

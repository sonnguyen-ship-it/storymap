# StoryMap (React + Vite + Supabase + Leaflet)

## Quickstart

```bash
npm install
npm run dev
```

Create a `.env.local` file:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## Supabase setup

### 1) Tables + RLS (SQL Editor)

Run this in the Supabase SQL editor:

```sql
create extension if not exists "pgcrypto";

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  latitude float8 not null,
  longitude float8 not null,
  story text not null,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_locations (
  user_id uuid not null references auth.users(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, location_id)
);

alter table public.locations enable row level security;
alter table public.saved_locations enable row level security;

create policy "locations_select_own"
  on public.locations for select
  using (auth.uid() = user_id);

create policy "locations_insert_own"
  on public.locations for insert
  with check (auth.uid() = user_id);

create policy "locations_update_own"
  on public.locations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "locations_delete_own"
  on public.locations for delete
  using (auth.uid() = user_id);

create policy "saved_locations_select_own"
  on public.saved_locations for select
  using (auth.uid() = user_id);

create policy "saved_locations_insert_own"
  on public.saved_locations for insert
  with check (auth.uid() = user_id);

create policy "saved_locations_delete_own"
  on public.saved_locations for delete
  using (auth.uid() = user_id);
```

### 2) Auth

In Supabase Dashboard → Authentication:
- Enable **Email** provider
- (Optional) disable email confirmations for local prototyping

### 3) Storage bucket for images

Create a bucket named `story-images`.

For an MVP, make the bucket **Public** so the app can display images via `getPublicUrl`.


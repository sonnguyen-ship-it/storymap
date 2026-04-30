-- Run in Supabase SQL Editor (or via CLI) to enable location lists / groups.
-- Groups are per-user; items reference locations the user can see (owned or saved).

create table if not exists public.location_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'New list',
  sort_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.location_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.location_lists (id) on delete cascade,
  location_id uuid not null references public.locations (id) on delete cascade,
  sort_index int not null default 0,
  created_at timestamptz not null default now(),
  unique (list_id, location_id)
);

create index if not exists location_lists_user_sort_idx on public.location_lists (user_id, sort_index);
create index if not exists location_list_items_list_sort_idx on public.location_list_items (list_id, sort_index);

alter table public.location_lists enable row level security;
alter table public.location_list_items enable row level security;

-- Idempotent policies: drop every policy on these tables (names/casing can differ if created by hand).
-- Run this whole file from the top; do not start below this block or drops will be skipped.
do $$
declare
  r record;
begin
  for r in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'location_lists'
  loop
    execute format('drop policy if exists %I on public.location_lists', r.policyname);
  end loop;

  for r in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'location_list_items'
  loop
    execute format('drop policy if exists %I on public.location_list_items', r.policyname);
  end loop;
end
$$;

-- Lists: only owner
create policy "location_lists_select_own"
  on public.location_lists for select
  using (auth.uid() = user_id);

create policy "location_lists_insert_own"
  on public.location_lists for insert
  with check (auth.uid() = user_id);

create policy "location_lists_update_own"
  on public.location_lists for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "location_lists_delete_own"
  on public.location_lists for delete
  using (auth.uid() = user_id);

-- Items: must belong to a list you own; location must be yours or saved
create policy "location_list_items_select_own"
  on public.location_list_items for select
  using (
    exists (
      select 1 from public.location_lists ll
      where ll.id = list_id and ll.user_id = auth.uid()
    )
  );

create policy "location_list_items_insert_own"
  on public.location_list_items for insert
  with check (
    exists (
      select 1 from public.location_lists ll
      where ll.id = list_id and ll.user_id = auth.uid()
    )
    and (
      exists (select 1 from public.locations l where l.id = location_id and l.user_id = auth.uid())
      or exists (
        select 1 from public.saved_locations sl
        where sl.location_id = location_id and sl.user_id = auth.uid()
      )
    )
  );

create policy "location_list_items_update_own"
  on public.location_list_items for update
  using (
    exists (
      select 1 from public.location_lists ll
      where ll.id = list_id and ll.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.location_lists ll
      where ll.id = list_id and ll.user_id = auth.uid()
    )
  );

create policy "location_list_items_delete_own"
  on public.location_list_items for delete
  using (
    exists (
      select 1 from public.location_lists ll
      where ll.id = list_id and ll.user_id = auth.uid()
    )
  );

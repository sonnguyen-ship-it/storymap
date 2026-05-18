-- VietNet: remove StoryMap schema (run once when repurposing this Supabase project).
-- Destructive — drops StoryMap tables, storage policies, and related objects.

-- Storage (StoryMap story-images bucket)
drop policy if exists "story_images_public_read" on storage.objects;
drop policy if exists "story_images_authenticated_insert_own_folder" on storage.objects;
drop policy if exists "story_images_authenticated_update_own_folder" on storage.objects;
drop policy if exists "story_images_authenticated_delete_own_folder" on storage.objects;
-- Delete bucket via Dashboard → Storage (not allowed in SQL)

-- Tables (dependency order)
drop table if exists public.location_list_items cascade;
drop table if exists public.location_lists cascade;
drop table if exists public.money_exchange_requests cascade;
drop table if exists public.saved_locations cascade;
drop table if exists public.locations cascade;

-- StoryMap functions/triggers (if present)
drop function if exists public.money_exchange_requests_set_user_id() cascade;

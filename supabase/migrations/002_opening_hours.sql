-- Add per-location opening hours field.
-- Safe to run multiple times.

alter table public.locations
  add column if not exists opening_hours text;


-- ============================================================================
-- StudySync Phase 3: Study Materials Progress & Bookmarks (Hardened)
-- ============================================================================
-- STATUS: LOCAL MIGRATION ONLY — NOT APPLIED TO REMOTE SUPABASE YET.
-- Depends on: 20261222000000_baseline_profiles.sql (private.set_updated_at).
-- Apply only after explicit approval, then run `supabase db advisors` and
-- regenerate `src/types/database.types.ts`.
-- ============================================================================

create table if not exists public.study_material_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_slug text not null check (subject_slug in ('dsa', 'oopd', 'os', 'c', 'cpp')),
  topic_id text not null check (char_length(trim(topic_id)) between 1 and 120),
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  is_bookmarked boolean not null default false,
  last_viewed_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_material_progress_user_topic_unique unique (user_id, topic_id),
  constraint study_material_progress_completed_consistency
    check (status = 'completed' or completed_at is null)
);

-- Composite index for fast per-user subject rollups and filters
create index if not exists idx_study_material_progress_user_subject
  on public.study_material_progress (user_id, subject_slug);

-- Partial index for fast bookmarked-topic retrieval per user
create index if not exists idx_study_material_progress_user_bookmarked
  on public.study_material_progress (user_id, is_bookmarked)
  where is_bookmarked = true;

-- Reuse locked-down private.set_updated_at() trigger function (SECURITY INVOKER, search_path='')
drop trigger if exists trg_study_material_progress_updated_at
  on public.study_material_progress;

create trigger trg_study_material_progress_updated_at
  before update on public.study_material_progress
  for each row
  execute function private.set_updated_at();

-- Explicit least-privilege Data API grants
revoke all on table public.study_material_progress from public, anon, authenticated;
grant select, insert, update, delete on table public.study_material_progress to authenticated;

-- Strict Row Level Security (ownership scoped via (select auth.uid()) = user_id)
alter table public.study_material_progress enable row level security;

drop policy if exists "Users can view own study material progress" on public.study_material_progress;
create policy "Users can view own study material progress"
  on public.study_material_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own study material progress" on public.study_material_progress;
create policy "Users can insert own study material progress"
  on public.study_material_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own study material progress" on public.study_material_progress;
create policy "Users can update own study material progress"
  on public.study_material_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own study material progress" on public.study_material_progress;
create policy "Users can delete own study material progress"
  on public.study_material_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

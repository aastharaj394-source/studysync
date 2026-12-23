-- ============================================================================
-- StudySync Baseline Migration: public.profiles (Existing Remote State)
-- ============================================================================
-- Project: studysync (clmthflfsgtvvktsiafp)
-- Remote PostgreSQL: PostgreSQL 17.12 (aarch64-unknown-linux-gnu)
--
-- STATUS: BASELINE REPRESENTING ALREADY-DEPLOYED REMOTE OBJECTS.
-- Do NOT blindly push against the existing remote DB before reconciling
-- migration history:
--   npx.cmd supabase migration repair --remote=clmthflfsgtvvktsiafp --status applied 20261222000000
--
-- Safe for fresh local / branch database replay.
-- Function bodies copied verbatim from remote pg_get_functiondef() output.
-- ============================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

CREATE OR REPLACE FUNCTION private.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
    begin
      insert into public.profiles (id, full_name, onboarding_completed)
      values (
        new.id,
        left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80),
        false
      )
      on conflict (id) do nothing;

      return new;
    end;
    $function$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

CREATE OR REPLACE FUNCTION private.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
    begin
      new.updated_at := now();
      return new;
    end;
    $function$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create table if not exists public.profiles (
  id uuid not null,
  full_name text not null default ''::text,
  institution text not null default ''::text,
  degree_program text not null default ''::text,
  major text not null default ''::text,
  academic_year text not null default 'year_1'::text,
  current_semester integer not null default 1,
  graduation_year integer not null default ((extract(year from now()))::integer + 3),
  grading_scale text not null default 'cgpa_10'::text,
  target_role text not null default ''::text,
  focus_areas text[] not null default array['academics'::text, 'skills'::text],
  weekly_study_goal_hours integer not null default 18,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_pkey primary key (id),
  constraint profiles_id_fkey
    foreign key (id) references auth.users (id) on delete cascade,
  constraint profiles_academic_year_check
    check (
      academic_year = any (
        array['year_1'::text, 'year_2'::text, 'year_3'::text, 'final_year'::text, 'postgraduate'::text]
      )
    ),
  constraint profiles_current_semester_check
    check (current_semester >= 1 and current_semester <= 12),
  constraint profiles_degree_program_check
    check (char_length(degree_program) <= 80),
  constraint profiles_focus_areas_check
    check (
      focus_areas <@ array[
        'academics'::text,
        'skills'::text,
        'projects'::text,
        'internships'::text,
        'placements'::text,
        'higher_studies'::text
      ]
      and cardinality(focus_areas) <= 6
    ),
  constraint profiles_full_name_check
    check (char_length(full_name) <= 80),
  constraint profiles_grading_scale_check
    check (grading_scale = any (array['cgpa_10'::text, 'gpa_4'::text, 'percentage'::text])),
  constraint profiles_graduation_year_check
    check (graduation_year >= 2020 and graduation_year <= 2100),
  constraint profiles_institution_check
    check (char_length(institution) <= 120),
  constraint profiles_major_check
    check (char_length(major) <= 80),
  constraint profiles_target_role_check
    check (char_length(target_role) <= 100),
  constraint profiles_weekly_study_goal_hours_check
    check (weekly_study_goal_hours >= 1 and weekly_study_goal_hours <= 80)
);

-- Triggers matching existing remote database
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Baseline grants matching remote ACL `arwdDxtm` (tightening lives in 20261223214500_harden_profiles_grants.sql)
revoke all on table public.profiles from public, anon;
grant select, insert, update, delete, truncate, references, trigger, maintain on table public.profiles to authenticated;
grant all on table public.profiles to service_role;

alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

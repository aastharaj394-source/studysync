-- ============================================================================
-- StudySync Phase 4: Academic Hub (Hardened with Composite Tenant FKs)
-- ============================================================================
-- STATUS: LOCAL MIGRATION ONLY — NOT APPLIED TO REMOTE SUPABASE YET.
-- Depends on: 20261222000000_baseline_profiles.sql (private.set_updated_at).
-- Target engine: PostgreSQL 17.12 (supports column-list ON DELETE SET NULL).
-- Apply only after explicit approval, then run `supabase db advisors` and
-- regenerate `src/types/database.types.ts`.
-- ============================================================================

create table if not exists public.academic_semesters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  term_number smallint not null check (term_number between 1 and 16),
  start_date date,
  end_date date,
  is_current boolean not null default false,
  sgpa_override numeric(4, 2)
    check (sgpa_override is null or (sgpa_override >= 0 and sgpa_override <= 10)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint academic_semesters_user_term_unique unique (user_id, term_number),
  constraint academic_semesters_user_id_id_unique unique (user_id, id),
  constraint academic_semesters_date_order
    check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists idx_academic_semesters_user
  on public.academic_semesters (user_id, term_number);

create table if not exists public.academic_courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  semester_id uuid not null,
  code text not null check (char_length(trim(code)) between 1 and 24),
  title text not null check (char_length(trim(title)) between 1 and 120),
  credits numeric(4, 1) not null default 3.0 check (credits > 0 and credits <= 20),
  instructor text check (instructor is null or char_length(instructor) <= 100),
  grade_point numeric(4, 2)
    check (grade_point is null or (grade_point >= 0 and grade_point <= 10)),
  letter_grade text check (letter_grade is null or char_length(letter_grade) <= 6),
  classes_held integer not null default 0 check (classes_held >= 0),
  classes_attended integer not null default 0 check (classes_attended >= 0),
  target_attendance_pct numeric(5, 2) not null default 75.00
    check (target_attendance_pct > 0 and target_attendance_pct <= 100),
  accent text not null default 'royal' check (accent in ('royal', 'lavender', 'teal', 'navy')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint academic_courses_user_id_id_unique unique (user_id, id),
  constraint academic_courses_user_semester_fkey
    foreign key (user_id, semester_id)
    references public.academic_semesters (user_id, id)
    on delete cascade,
  constraint academic_courses_attendance_bounds check (classes_attended <= classes_held)
);

-- Covers both per-user listing and composite FK cascade scans
create index if not exists idx_academic_courses_user_semester
  on public.academic_courses (user_id, semester_id);

create table if not exists public.academic_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  semester_id uuid,
  course_id uuid,
  title text not null check (char_length(trim(title)) between 1 and 140),
  kind text not null default 'assignment'
    check (kind in ('assignment', 'exam', 'quiz', 'lab', 'project')),
  due_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  weight_pct numeric(5, 2) check (weight_pct is null or (weight_pct >= 0 and weight_pct <= 100)),
  notes text check (notes is null or char_length(notes) <= 2000),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Column-list ON DELETE SET NULL preserves user_id NOT NULL while preventing cross-tenant FK links
  constraint academic_assessments_user_semester_fkey
    foreign key (user_id, semester_id)
    references public.academic_semesters (user_id, id)
    on delete set null (semester_id),
  constraint academic_assessments_user_course_fkey
    foreign key (user_id, course_id)
    references public.academic_courses (user_id, id)
    on delete set null (course_id),
  constraint academic_assessments_completed_consistency
    check (status = 'completed' or completed_at is null)
);

create index if not exists idx_academic_assessments_user_due
  on public.academic_assessments (user_id, due_date asc nulls last);

create index if not exists idx_academic_assessments_user_semester
  on public.academic_assessments (user_id, semester_id)
  where semester_id is not null;

create index if not exists idx_academic_assessments_user_course
  on public.academic_assessments (user_id, course_id)
  where course_id is not null;

create index if not exists idx_academic_assessments_open
  on public.academic_assessments (user_id, status, due_date)
  where status <> 'completed';

-- Reuse locked-down private.set_updated_at() trigger function (SECURITY INVOKER, search_path='')
drop trigger if exists trg_academic_semesters_updated_at on public.academic_semesters;
create trigger trg_academic_semesters_updated_at
  before update on public.academic_semesters
  for each row execute function private.set_updated_at();

drop trigger if exists trg_academic_courses_updated_at on public.academic_courses;
create trigger trg_academic_courses_updated_at
  before update on public.academic_courses
  for each row execute function private.set_updated_at();

drop trigger if exists trg_academic_assessments_updated_at on public.academic_assessments;
create trigger trg_academic_assessments_updated_at
  before update on public.academic_assessments
  for each row execute function private.set_updated_at();

-- Explicit least-privilege Data API grants
revoke all on table public.academic_semesters from public, anon, authenticated;
revoke all on table public.academic_courses from public, anon, authenticated;
revoke all on table public.academic_assessments from public, anon, authenticated;

grant select, insert, update, delete on table public.academic_semesters to authenticated;
grant select, insert, update, delete on table public.academic_courses to authenticated;
grant select, insert, update, delete on table public.academic_assessments to authenticated;

-- Strict Row Level Security scoped via (select auth.uid()) = user_id
alter table public.academic_semesters enable row level security;
alter table public.academic_courses enable row level security;
alter table public.academic_assessments enable row level security;

-- academic_semesters policies
drop policy if exists "Users can view own academic semesters" on public.academic_semesters;
create policy "Users can view own academic semesters"
  on public.academic_semesters for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own academic semesters" on public.academic_semesters;
create policy "Users can insert own academic semesters"
  on public.academic_semesters for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own academic semesters" on public.academic_semesters;
create policy "Users can update own academic semesters"
  on public.academic_semesters for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own academic semesters" on public.academic_semesters;
create policy "Users can delete own academic semesters"
  on public.academic_semesters for delete to authenticated
  using ((select auth.uid()) = user_id);

-- academic_courses policies
drop policy if exists "Users can view own academic courses" on public.academic_courses;
create policy "Users can view own academic courses"
  on public.academic_courses for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own academic courses" on public.academic_courses;
create policy "Users can insert own academic courses"
  on public.academic_courses for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own academic courses" on public.academic_courses;
create policy "Users can update own academic courses"
  on public.academic_courses for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own academic courses" on public.academic_courses;
create policy "Users can delete own academic courses"
  on public.academic_courses for delete to authenticated
  using ((select auth.uid()) = user_id);

-- academic_assessments policies
drop policy if exists "Users can view own academic assessments" on public.academic_assessments;
create policy "Users can view own academic assessments"
  on public.academic_assessments for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own academic assessments" on public.academic_assessments;
create policy "Users can insert own academic assessments"
  on public.academic_assessments for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own academic assessments" on public.academic_assessments;
create policy "Users can update own academic assessments"
  on public.academic_assessments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own academic assessments" on public.academic_assessments;
create policy "Users can delete own academic assessments"
  on public.academic_assessments for delete to authenticated
  using ((select auth.uid()) = user_id);

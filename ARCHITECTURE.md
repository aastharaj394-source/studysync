# StudySync — Architecture Guide

This document reflects the **actual implemented architecture** of StudySync at `F:\Studysync`.

---

## 1. High-Level Architecture

```text
Browser (React 19 + Vite 8 + TypeScript + Tailwind v4)
  ├── Public Routes: /, /login, /signup, /forgot-password, /reset-password, /verify-email, /auth/callback
  ├── Authenticated Guard: RequireAuth -> /onboarding
  └── Workspace Guard: RequireAuth -> RequireOnboardingComplete -> AppShell (Outlet)
        ├── /dashboard                    (Sample briefing preview)
        ├── /academics                    (Semesters, courses, attendance, assessments, GPA)
        ├── /ai                           (6-tab AI hub + deterministic workspace engines)
        ├── /career                       (Tracks, real skill-gap analysis, Year 1-4 roadmaps)
        ├── /resume                       (Editable templates, PDF print, deterministic ATS check)
        ├── /interviews                   (4-pillar practice bank + self-rating + notes)
        ├── /placements                   (Application pipeline CRUD + transparent readiness)
        ├── /journey                      (Goals, local streaks, solo rooms, analytics, timeline)
        ├── /resources                    (Study Materials Hub: 5 subjects, 66 topics)
        │   ├── /resources/:subjectSlug   (4 expandable units + free external links)
        │   └── /resources/:subjectSlug/:topicSlug (Reader, TOC, progress bar, copyable code)
        └── /settings                     (Appearance themes, profile editor, password update)

Persistence & Backend Boundaries
  ├── Supabase Auth (Live PKCE email/password authentication)
  ├── Supabase PostgreSQL (RLS migrations ready locally under supabase/migrations/)
  ├── Honest Per-User localStorage Fallback (Isolated by user.id when tables are unmigrated)
  └── Supabase Edge Function (supabase/functions/ai-assistant)
        └── Provider-independent adapter (GeminiProviderAdapter using GEMINI_API_KEY secret)
```

---

## 2. Folder Structure

```text
src/
├── app/                # App root, router (lazy routes), auth/onboarding guards, QueryClient
├── assets/             # Local optimized static assets (hero photography)
├── components/
│   ├── layout/         # AppShell (sidebar, topbar, search combobox), ThemeProvider, ThemeToggle
│   ├── shared/         # BrandMark, MotivationalQuoteCard, PageHeader, EmptyState, ErrorState
│   └── ui/             # Reusable accessible primitives (Button, Card, Dialog, Input, Progress, etc.)
├── config/             # Navigation registry (10 sidebar items) & nested-path matching
├── data/               # 100+ motivational quotes (verified authors + clearly labelled originals)
├── features/
│   ├── academic-hub/   # Types, pure GPA/attendance math, service, hook, dialogs, tabs, page
│   ├── ai-hub/         # Edge Function client, Zod quiz parser, deterministic engines, 6-tab page
│   ├── auth/           # Supabase Auth service, provider, validation, login/signup/recovery pages
│   ├── career/         # Career tracks, interview bank, per-user storage, 4 Career Suite pages
│   ├── dashboard/      # Dashboard briefing & skeleton
│   ├── journey/        # Goals, timezone-safe streak math, timeline, solo rooms, analytics, page
│   ├── landing/        # Public landing page
│   ├── onboarding/     # 3-step onboarding wizard + per-user sessionStorage skip state
│   ├── settings/       # Theme & account settings
│   └── study-materials/# Full 5-subject lazy curriculum (DSA, OOPD, OS, C, C++), reader, progress
├── hooks/              # Theme & quote hooks
├── lib/                # Public env validation (Zod), Supabase client factory, cn() utility
├── styles/             # Tailwind v4 design tokens (Midnight Navy, Royal Indigo, Lavender, Teal)
├── test/               # 15 Vitest test files (70 tests)
└── types/              # Module metadata & Database types placeholder
supabase/
├── functions/
│   ├── _shared/ai/     # Provider-independent contract, registry & Gemini adapter
│   └── ai-assistant/   # Authenticated Edge Function endpoint
└── migrations/         # Local-only SQL migrations with strict RLS (NOT applied remotely)
```

---

## 3. Security & RLS Review

| Check                       |      Status      | Details                                                                                                                                                                                                                                                                                                   |
| :-------------------------- | :--------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No secrets in frontend      |     **PASS**     | Automated scan of `src/` confirmed zero `service_role`, `AIza*`, or private keys                                                                                                                                                                                                                          |
| No unsafe HTML injection    |     **PASS**     | Zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval()` in `src/`. Study notes render inline `` `code` `` and `**bold**` strictly as React nodes                                                                                                                                                         |
| Environment validation      |     **PASS**     | `src/lib/env.ts` parses only `VITE_*` variables with Zod and fails gracefully when absent                                                                                                                                                                                                                 |
| Route protection            |     **PASS**     | All workspace routes live behind `RequireAuth` → `RequireOnboardingComplete`; verified unauthenticated redirects in live Chrome                                                                                                                                                                           |
| SQL RLS migrations          | **PASS (Local)** | Both `study_material_progress` and `academic_hub` migrations enforce `revoke all from anon, public`, least-privilege `authenticated` grants, `SECURITY INVOKER` triggers with `set search_path = ''`, FK/composite indexes, and `(select auth.uid()) = user_id` policies on `SELECT/INSERT/UPDATE/DELETE` |
| Edge Function auth & errors |     **PASS**     | Requires `Bearer` JWT header, validates feature key & prompt length (`3–12,000`), reads `GEMINI_API_KEY` solely from Deno env, returns honest `503` `AI_NOT_CONFIGURED` if missing                                                                                                                        |
| Per-user browser isolation  |     **PASS**     | All `localStorage` fallback keys are namespaced by authenticated `user.id`                                                                                                                                                                                                                                |

---

## 4. Accessibility & Responsive Review

- **Themes:** Light (`#F7F8FC`), Dark (`#0D1428`), and System (`prefers-color-scheme`) supported across every page and Recharts chart.
- **Dialogs:** Reusable `Dialog` implements `role="dialog"`, `aria-modal="true"`, auto-focus, `Tab` focus trap, `Escape` dismissal, backdrop click, body scroll lock, and focus restoration.
- **Form hygiene:** All search, filter, and dialog inputs/selects include explicit `id`/`name` and label bindings (zero Chrome DevTools form-field issues).
- **Mobile viewports:** Verified `375px` and `390px` with zero horizontal overflow (`scrollWidth === innerWidth`) across Study Materials (including scrollable code blocks) and Academic Hub.

---

## 5. Performance & Code Splitting

- Every workspace route is lazy-loaded via `React.lazy` + `Suspense` with bespoke skeletons.
- All 5 Study Materials subjects (`dsa`, `oopd`, `os`, `c`, `cpp`) dynamically import on demand (29–35 kB each).
- Vite 8 Rolldown splits shared vendor bundles (`vendor-react`, `vendor-supabase`, `vendor-forms`, `vendor-icons`, `vendor-charts`) for clean caching and faster route transitions.
- Print CSS (`print:hidden`) produces clean ATS-ready PDF exports from `/resume` without external PDF libraries.

---

## 6. Known Limitations (Honest Disclosure)

1. **Remote database migrations pending:** Local SQL migrations exist in `supabase/migrations/` but are unapplied remotely. Until approved and applied (plus `public.profiles`), workspace modules honestly store data per user in browser `localStorage` with visible notices.
2. **Server-side Gemini secret pending:** `supabase/functions/ai-assistant` is implemented and ready to deploy, but `GEMINI_API_KEY` is not yet provisioned on the remote project.
3. **Realtime Community pending:** `/journey`'s Study Rooms feature provides real solo Pomodoro rooms and planning. Shared multi-user presence and chat require Supabase Realtime channels and community tables with RLS.
4. **Hero image size:** `src/assets/hero-student.jpg` (`616 kB`) can be converted to WebP/AVIF in a future media optimization pass.
5. **Unused dependency:** `date-fns` is currently installed in `package.json` and can be removed in a post-submission cleanup.

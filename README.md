# StudySync — Your Student Life Organiser

> **Plan smarter. Learn better. Build your skills. Prepare for your dream career.**

StudySync is a modern, AI-ready academic productivity SaaS platform built for college students. It unifies core CS study materials, academic planning, attendance tracking, SGPA/CGPA analytics, AI learning tools, career roadmaps, resume building, interview practice, placement tracking, and personal growth in one cohesive, responsive interface.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, shadcn/ui-style primitives, Lucide icons, Recharts
- **Forms & Validation:** React Hook Form, Zod
- **Routing & State:** React Router v7, TanStack Query, React Context
- **Backend / Cloud (Ready to Connect):** Supabase Auth, PostgreSQL (with strict RLS migrations authored locally), Edge Functions (Deno)
- **AI Architecture:** Provider-independent server-side adapter (`supabase/functions/_shared/ai/`) supporting Google Gemini (`GEMINI_API_KEY` stored strictly as an Edge Function secret)
- **Quality & Testing:** ESLint, Prettier, Vitest, React Testing Library
- **Deployment:** Vercel SPA configuration (`vercel.json`)

---

## Getting Started

### 1. Prerequisites

- Node.js 20+ (verified on Node `v24`)
- npm (on Windows PowerShell where `npm.ps1` may be restricted, use `npm.cmd` and `npx.cmd`)

### 2. Install Dependencies

```bash
npm install
```

_(Windows PowerShell: `npm.cmd install`)_

### 3. Environment Variables

Copy `.env.example` to `.env.local` and supply **public** values only:

```env
VITE_APP_NAME=StudySync
VITE_APP_URL=http://localhost:5173
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-anon-key>
```

> **Security Rule:** Never place `service_role` keys, database passwords, or AI API keys (`GEMINI_API_KEY`) in any `VITE_*` variable or frontend file.

### 4. Run Locally

```bash
npm run dev
```

Open `http://localhost:5173`.

### 5. Verification Commands

```bash
npm run typecheck      # Strict TypeScript check
npm run lint           # ESLint (0 warnings expected)
npm run format:check   # Prettier formatting check
npm test               # Vitest unit & UI test suite
npm run build          # Typecheck + Vite production build
```

---

## Feature Matrix (All 8 Phases)

| Phase | Module / Route                                                                                                                                    |                         Status                          | Persistence / Integration Notes                                                                                                                                                                                                                                                     |
| :---: | :------------------------------------------------------------------------------------------------------------------------------------------------ | :-----------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** | Scaffolding, Design System & CI checks                                                                                                            |                     **Implemented**                     | Git, Vite, Tailwind v4, tokens, ESLint, Prettier, Vitest, `vercel.json`                                                                                                                                                                                                             |
| **1** | Landing Page, App Shell, Themes & Dashboard (`/`, `/dashboard`, `/settings`)                                                                      |                     **Implemented**                     | Light/Dark/System themes, 100+ verified/original quotes, keyboard-accessible search; Dashboard explicitly labelled as sample preview                                                                                                                                                |
| **2** | Supabase Auth, Guards & Onboarding (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback`, `/onboarding`) | **Implemented (Auth live; Profiles migration pending)** | Real Supabase PKCE email/password auth & route guards; onboarding saves once `public.profiles` migration is applied                                                                                                                                                                 |
| **3** | Study Materials (`/resources`, `/resources/:subjectSlug`, `/resources/:subjectSlug/:topicSlug`)                                                   | **Implemented (Full 5 subjects, 20 units, 66 topics)**  | DSA, OOPD, OS, C, C++ notes + free attributed links; honest per-user `localStorage` fallback until `study_material_progress` migration is applied                                                                                                                                   |
| **4** | Academic Hub (`/academics`)                                                                                                                       |                     **Implemented**                     | Semesters & Courses CRUD, Attendance Tracker with safe-skip/recovery math, Assignments & Exams, SGPA/CGPA Calculator (`10-pt` & `4.0`) + Recharts trend chart; local fallback until Phase 4 migration is applied                                                                    |
| **5** | AI Learning Hub (`/ai`)                                                                                                                           |             **Partially Live / Edge-Ready**             | Deterministic _Adaptive Planner_, _Study DNA_, _Risk Predictor_, and _Recommendations_ run live from workspace data. _Study Assistant_ & _Notes-to-Quiz_ call server-side `ai-assistant` Edge Function and honestly report unconfigured status until deployed with `GEMINI_API_KEY` |
| **6** | CareerSync Suite (`/career`, `/resume`, `/interviews`, `/placements`)                                                                             |                     **Implemented**                     | Career discovery, skill-gap analysis linked to real progress, Year 1–4 roadmaps, printable Resume Builder + ATS checklist, Interview prep bank, Placement tracker (starts empty, zero fake listings); per-user `localStorage`                                                       |
| **7** | My Journey & Community (`/journey`)                                                                                                               |           **Implemented (Local Solo Rooms)**            | Goals & milestones CRUD, timezone-safe Study Streaks, personal Pomodoro Focus Rooms, real Productivity Analytics, genuine Learning Timeline. Multi-user Realtime community chat requires Supabase Realtime & room tables (not provisioned yet)                                      |
| **8** | Production, Security, Docs & Launch                                                                                                               |                     **Implemented**                     | Vendor code-splitting, security audit, `README.md`, `ARCHITECTURE.md`, full automated verification                                                                                                                                                                                  |

---

## Pending Supabase Backend Setup (Do Not Apply Without Approval)

Local SQL migrations are authored under `supabase/migrations/` and have **not** been applied to the remote Supabase project:

1. Create/apply `public.profiles` migration (for persistent onboarding & profile editing).
2. Apply `supabase/migrations/20261223140700_create_study_material_progress.sql`.
3. Apply `supabase/migrations/20261223150500_create_academic_hub.sql`.
4. Run Supabase Advisors and regenerate `src/types/database.types.ts`:
   ```bash
   npx supabase gen types typescript --project-id <PROJECT_REF> > src/types/database.types.ts
   ```
5. Deploy the server-side Gemini Edge Function when ready:
   ```bash
   supabase secrets set GEMINI_API_KEY=<YOUR_KEY> AI_PROVIDER=gemini
   supabase functions deploy ai-assistant
   ```

---

## Deployment (Vercel)

1. Push the repository to GitHub (confirm `.env.local` is excluded by `.gitignore`).
2. Import the repository into Vercel (framework preset: **Vite**).
3. Configure the 4 public `VITE_*` environment variables in Vercel Project Settings.
4. `vercel.json` handles SPA fallback routing to `index.html` automatically.

---

## Demo & Submission Checklist

- [x] `npm.cmd run typecheck` — 0 errors
- [x] `npm.cmd run lint` — 0 errors, 0 warnings
- [x] `npm.cmd run format:check` — clean
- [x] `npm.cmd test` — 15/15 test files, 70/70 tests passing
- [x] `npm.cmd run build` — production bundle succeeds cleanly
- [x] Zero secrets, `service_role` keys, or `dangerouslySetInnerHTML` in frontend code
- [x] All 10 sidebar routes lead to real, interactive pages behind auth guards
- [ ] Apply local Supabase migrations & deploy `ai-assistant` Edge Function (requires explicit approval + CLI/MCP access)
- [ ] Configure live Vercel production deployment & custom domain

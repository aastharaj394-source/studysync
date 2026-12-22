# StudySync Product & Architecture Roadmap

This roadmap tracks MVP implementation phases and preserves future modules so they can be added incrementally without rewriting core architecture.

## MVP Phases (Current Focus)

- **Phase 0 — Scaffolding & Git** ✅ _(current phase)_
  - Git init, Vite + React + strict TypeScript, Tailwind CSS v4, shadcn/ui config
  - Navy / Royal Blue / Lavender / Teal design tokens (Light & Dark mode)
  - ESLint, Prettier, Vitest, `.env.example`, `vercel.json`
  - Provider-independent AI adapter contract (`supabase/functions/_shared/ai/types.ts`)
- **Phase 1 — App Shell & Design System**
  - Responsive sidebar rail, top bar, mobile nav, `EmptyState`, `ErrorState`, `PageHeader`, `DataCard`, loading skeletons
- **Phase 2 — Supabase Core & Email/Password Auth**
  - Live Supabase project connection, migrations + RLS + advisors
  - Email/password auth: sign up, sign in, sign out, email verification, forgot password, password reset, protected routes
  - Student onboarding & settings
- **Phase 3 — Academics & Dashboard Foundation**
  - Semesters, courses, assignments/exams CRUD, SGPA/CGPA foundation, dashboard KPIs
- **Phase 4 — Tasks & Study Planner**
  - Task CRUD, status board/list, Pomodoro/focus session logger, Recharts weekly analytics
- **Phase 5 — Goals & Skills Foundation**
  - Long-term goals, milestone rollups, skills inventory & proficiency progress
- **Phase 6 — Career, Placement Readiness & Vault**
  - Target roles, application pipeline, placement checklist, private Supabase Storage vault
- **Phase 7 — AI Advisor (Google Gemini via Provider-Independent Edge Function)**
  - `gemini` adapter behind `AIProviderAdapter`
  - JWT verification, Zod validation, `ai_usage_logs` rate limits, real error states
- **Phase 8 — QA, Security Hardening & Vercel Deployment**
  - Full RLS audit, bundle secret scan, Vitest suite, accessibility pass, GitHub + Vercel deployment

## Post-MVP Expansion Modules (Preserved in Architecture)

1. **Advanced Academic Hub** — Attendance tracking, rich SGPA/CGPA simulator, academic analytics & study load forecasting.
2. **AI Learning Hub** — Conversational study assistant, adaptive study planner, notes-to-quiz generation, Study DNA profiling.
3. **CareerSync** — Career discovery, personalised roadmaps for Year 1, Year 2, Year 3, and Final-Year students, skill-gap analysis, project recommendations.
4. **Resume Builder** — Editable templates, ATS scoring analysis, job-description matching, PDF export.
5. **Interview Preparation** — Technical, HR, coding, and aptitude practice hub with structured feedback.
6. **Placement Readiness Dashboard** — Transparent weighted readiness metrics paired with job/internship application analytics.
7. **My Journey** — Long-term dreams, vision boards, milestones, daily goals, and motivational coaching.
8. **Community & Collaboration** — Study groups, shared note spaces, and peer accountability.
9. **Future Auth Enhancement** — Google OAuth & additional providers after email/password MVP is stable.

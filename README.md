# StudySync — Your Student Life Organiser

An AI-powered student platform built with **React + Vite + TypeScript (strict)**, **Tailwind CSS v4**, **shadcn/ui**, **Recharts**, and **Supabase** (PostgreSQL, Auth, Storage, Edge Functions).

## Local Development (Windows PowerShell)

> Note: If `npm.ps1` is blocked by execution policy on Windows, use `npm.cmd`.

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

## Quality Checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
```

## Security Rules

- Only `VITE_`-prefixed public variables belong in `.env.local` (see `.env.example`).
- Never place `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or database passwords in frontend code.
- All AI calls run server-side through Supabase Edge Functions using the provider-independent contract in `supabase/functions/_shared/ai/types.ts` (initial adapter: Google Gemini in Phase 7).
- See [docs/ROADMAP.md](docs/ROADMAP.md) for MVP phases and preserved post-MVP expansion modules.

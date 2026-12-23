-- ============================================================================
-- StudySync Security Hardening: public.profiles Least-Privilege Grants
-- ============================================================================
-- STATUS: LOCAL MIGRATION ONLY — NOT APPLIED TO REMOTE SUPABASE YET.
-- Removes all unnecessary privileges (DELETE, TRUNCATE, REFERENCES, TRIGGER,
-- and PostgreSQL 17 MAINTAIN) from `authenticated` on public.profiles.
-- No DELETE RLS policy exists on public.profiles, and PostgREST only requires
-- SELECT, INSERT, and UPDATE. `service_role` and `postgres` retain full access.
-- ============================================================================

revoke all on table public.profiles from authenticated;
grant select, insert, update on table public.profiles to authenticated;

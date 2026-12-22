/**
 * Database type definitions placeholder.
 *
 * In Phase 2, once the Supabase project is created and migrations are applied,
 * replace this file with the exact generated schema types:
 *
 *   npx supabase gen types typescript --project-id <PROJECT_REF> > src/types/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

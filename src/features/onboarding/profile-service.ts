import { getSupabaseClient } from "@/lib/supabase";
import {
  studentProfileRowSchema,
  type ProfileStatus,
  type StudentProfile,
  type StudentProfileFormInput,
} from "@/features/onboarding/types";

export interface FetchProfileResult {
  status: ProfileStatus;
  profile: StudentProfile | null;
  errorMessage: string | null;
}

export class MissingProfilesSchemaError extends Error {
  constructor() {
    super(
      "The Supabase `profiles` table has not been migrated yet. Reconnect Supabase MCP to project clmthflfsgtvvktsiafp to apply Phase 2 migrations before saving profile data.",
    );
    this.name = "MissingProfilesSchemaError";
  }
}

interface PostgrestErrorLike {
  code?: string;
  message?: string;
  details?: string | null;
}

function isMissingTableError(error: PostgrestErrorLike | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("could not find the table") ||
    message.includes('relation "public.profiles" does not exist') ||
    message.includes('relation "profiles" does not exist')
  );
}

/**
 * Queries the `profiles` table planned for the Phase 2 migration.
 * Untyped table access is intentionally isolated here until `database.types.ts`
 * is generated from the live Supabase schema.
 *
 * StudySync never fabricates profile records when the schema is absent.
 */
function getProfilesTable() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return null;
  }
  const untyped = supabase as unknown as {
    from: (table: string) => {
      select: (columns: string) => {
        eq: (
          column: string,
          value: string,
        ) => {
          maybeSingle: () => Promise<{ data: unknown; error: PostgrestErrorLike | null }>;
        };
      };
      upsert: (
        values: Record<string, unknown>,
        options: { onConflict: string },
      ) => {
        select: () => {
          single: () => Promise<{ data: unknown; error: PostgrestErrorLike | null }>;
        };
      };
    };
  };
  return untyped.from("profiles");
}

export async function fetchStudentProfile(userId: string): Promise<FetchProfileResult> {
  const table = getProfilesTable();
  if (!table) {
    return {
      status: "missing_schema",
      profile: null,
      errorMessage: "Supabase is not configured in this environment.",
    };
  }

  try {
    const { data, error } = await table
      .select(
        "id, full_name, institution, degree_program, major, academic_year, current_semester, graduation_year, grading_scale, target_role, focus_areas, weekly_study_goal_hours, onboarding_completed, updated_at",
      )
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          status: "missing_schema",
          profile: null,
          errorMessage: new MissingProfilesSchemaError().message,
        };
      }
      return {
        status: "error",
        profile: null,
        errorMessage: error.message ?? "Could not load your student profile.",
      };
    }

    if (!data) {
      return {
        status: "ready",
        profile: null,
        errorMessage: null,
      };
    }

    return {
      status: "ready",
      profile: studentProfileRowSchema.parse(data),
      errorMessage: null,
    };
  } catch (err) {
    return {
      status: "error",
      profile: null,
      errorMessage:
        err instanceof Error ? err.message : "Unexpected error loading your student profile.",
    };
  }
}

export async function saveStudentProfile(
  userId: string,
  input: StudentProfileFormInput,
  options: { onboardingCompleted: boolean },
): Promise<StudentProfile> {
  const table = getProfilesTable();
  if (!table) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to save your profile.",
    );
  }

  const payload = {
    id: userId,
    full_name: input.fullName.trim(),
    institution: input.institution.trim(),
    degree_program: input.degreeProgram.trim(),
    major: input.major.trim(),
    academic_year: input.academicYear,
    current_semester: input.currentSemester,
    graduation_year: input.graduationYear,
    grading_scale: input.gradingScale,
    target_role: input.targetRole.trim(),
    focus_areas: input.focusAreas,
    weekly_study_goal_hours: input.weeklyStudyGoalHours,
    onboarding_completed: options.onboardingCompleted,
  };

  const { data, error } = await table.upsert(payload, { onConflict: "id" }).select().single();

  if (error) {
    if (isMissingTableError(error)) {
      throw new MissingProfilesSchemaError();
    }
    throw new Error(error.message ?? "Failed to save your student profile.");
  }

  return studentProfileRowSchema.parse(data);
}
